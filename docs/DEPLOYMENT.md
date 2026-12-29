# Deploying tankindex.eu: a step-by-step guide

This guide takes the app from "runs on my PC" to "live at <https://tankindex.eu>, redeployed automatically on every push to `main`". Each step says **what** you do, **why**, the exact commands, **how to check it worked**, and where to read more.

### How to read the commands

- **PC (PowerShell)**: run on your Windows machine.
- **VPS**: run on the server, after you log in over SSH.
- Replace the placeholders:
  - `<VPS_IP>`: your server's public IPv4 address, from your VPS provider's control panel.
  - `<you>`: the Linux username you create for yourself in step 2 (e.g. `tamas`).

Work through the steps **in order**. Each step ends with a **Done when** check. Don't move on until it passes.

## Contents

0. [The big picture](#0-the-big-picture)
1. [The deployment files in this repo](#1-the-deployment-files-in-this-repo)
2. [Log in with SSH keys and lock down SSH](#2-log-in-with-ssh-keys-and-lock-down-ssh)
3. [System updates and firewall](#3-system-updates-and-firewall)
4. [Docker and the deploy user](#4-docker-and-the-deploy-user)
5. [The server's .env file](#5-the-servers-env-file)
6. [Let the VPS reach MongoDB Atlas](#6-let-the-vps-reach-mongodb-atlas)
7. [Point the domain at the VPS (DNS)](#7-point-the-domain-at-the-vps-dns)
8. [Deploy key and GitHub secrets](#8-deploy-key-and-github-secrets)
9. [The workflow, explained](#9-the-workflow-explained)
10. [The first deploy](#10-the-first-deploy)
11. [Day-to-day operations](#11-day-to-day-operations)
12. [After going live](#12-after-going-live)
13. [Troubleshooting](#13-troubleshooting)
14. [Resources](#14-resources)

---

## 0. The big picture

```text
 You: git push origin main
          │
          ▼
 ┌──────────────────────── GitHub Actions (.github/workflows/deploy.yml) ────────────────────────┐
 │ 1. test    npm ci → npm run lint → npm test                       (stops here if anything fails) │
 │ 2. build   docker build → push image to ghcr.io/nagytommy76/worldoftanksindex                  │
 │ 3. deploy  copy compose.yaml + caddy/Caddyfile to the VPS, then over SSH:                      │
 │            docker compose pull && docker compose up -d                                         │
 │ 4. check   curl https://tankindex.eu                                                           │
 └─────────────────────────────────────────────────────────────────────────────────────────────────┘
          │
          ▼
 ┌──────────────────────── Your Ubuntu VPS ────────────────────────┐
 │  Internet ──► Caddy container (ports 80/443, HTTPS certificates) │
 │                   │  forwards requests to                         │
 │                   ▼                                               │
 │              app container (Next.js, port 3000, not public)  ──────────► MongoDB Atlas
 └──────────────────────────────────────────────────────────────────┘
```

The server never builds anything: it only **downloads a finished image** and runs it. That keeps the VPS small and the deploys fast.

### Glossary

| Term | Meaning here |
| --- | --- |
| **Image** | A packaged, read-only snapshot of the app: Node.js + the built Next.js server. Built by the `Dockerfile`. |
| **Container** | A running instance of an image. Stopping it and starting a new one from a newer image is what a deploy is. |
| **Registry** | A storage service for images. We use **GHCR** (GitHub Container Registry, `ghcr.io`), which comes free with your GitHub account. |
| **Docker Compose** | Starts several containers together from one file (`compose.yaml`): here the app and Caddy. |
| **Reverse proxy** | A server that receives every request from the internet and forwards it to the app. **Caddy** does this and also handles HTTPS. |
| **CI** (Continuous Integration) | Every push is linted and tested automatically. |
| **CD** (Continuous Deployment) | Every push that passes CI goes live automatically. |
| **Secret** | A value (password, SSH key) stored encrypted in GitHub, never in the code. GitHub hides it in logs. |
| **SSH key pair** | A **private key** (stays secret, like a password) and a **public key** (safe to share; you put it on servers you want to log in to). |

---

## 1. The deployment files in this repo

**What:** Get to know the files that make the deployment work, then commit them. **Don't push yet:** pushing to `main` starts a deploy, and the server isn't ready. You'll push in step 10.

### `next.config.ts`: `output: 'standalone'`

`next build` then also writes `.next/standalone/`: a minimal `server.js` plus only the `node_modules` the server needs. The Docker image ships just that folder instead of your entire `node_modules`, so it's much smaller.

### `app/layout.tsx` and `app/sitemap.ts`: `dynamic = 'force-dynamic'`

The Docker build runs in GitHub Actions **without** your database password. These settings tell Next.js to render pages when a visitor requests them (when the database is available) instead of during the build. The sitemap is also generated per request now. Otherwise it would be built without the database, list no vehicles, and stay that way for up to a day after every deploy.

### `Dockerfile`: how the image is built

It has three **stages**. Each starts fresh, and only what's copied forward survives:

1. **`deps`**: copies only `package.json` + `package-lock.json` and runs `npm ci`. Docker caches this layer, so as long as your dependencies don't change, later builds skip the install. `MONGOMS_DISABLE_POSTINSTALL=1` stops the test-only `mongodb-memory-server` package from downloading a 100 MB MongoDB binary that the image doesn't need.
2. **`builder`**: copies the source code and runs `npm run build`.
3. **`runner`**: the final image. It contains only `public/`, `.next/standalone` and `.next/static`. It runs as the non-root `node` user (if someone ever broke into the app, they wouldn't be root inside the container), listens on port 3000 and starts with `node server.js`.

### `.dockerignore`: what the build never sees

Like `.gitignore`, but for Docker. The important line is `.env*`: your local secrets can never end up inside the image. Tests, docs and `node_modules` are also excluded, which keeps builds fast.

### `compose.yaml`: what runs on the server

Two services:

- **`app`**: the image from GHCR. `env_file: .env` loads `MONGODB_URI` from a file that exists **only on the server** (step 5). It has **no `ports:`**, so it can't be reached from the internet directly, only by Caddy over Docker's internal network. The `next-cache` volume keeps Next.js's optimized tank images across deploys.
- **`caddy`**: the only container with public ports (80, 443, and 443/udp for HTTP/3). The `caddy-data` volume stores the HTTPS certificates, so a restart doesn't request new ones.

Both services have `restart: unless-stopped` (they come back after a crash or reboot) and log rotation (at most 3 × 10 MB of logs each, so logs can't fill the disk).

### `caddy/Caddyfile`: the reverse proxy config

```text
www.tankindex.eu { redir https://tankindex.eu{uri} permanent }
tankindex.eu     { encode zstd gzip; reverse_proxy app:3000 }
```

Because the domain names are listed, Caddy **automatically** gets free Let's Encrypt certificates for them, renews them, and redirects `http://` to `https://`. `app:3000` means "the service named `app` in compose.yaml, port 3000". It sits in its own `caddy/` folder because compose mounts the folder; a single mounted file would go stale when a deploy replaces it.

### `.github/workflows/deploy.yml`: the pipeline

Explained in detail in [step 9](#9-the-workflow-explained).

### Commit

**PC (PowerShell)**, in the project folder:

```powershell
git status                 # review: .env must NOT be listed (it's in .gitignore)
git add .
git commit -m "Add Docker, Caddy and GitHub Actions deployment"
```

**Done when:** `git status` says "nothing to commit". (`git log origin/main..` shows your unpushed commit.)

---

## 2. Log in with SSH keys and lock down SSH

**What:** Replace password logins with SSH keys, create your own admin user and disable root login.
**Why:** Bots try to guess SSH passwords on every server on the internet, all day. A key can't be guessed.

> **Golden rule for this step:** keep one SSH session open the whole time, and test every change from a **second** terminal window. If you break SSH, the open session lets you fix it. (If you do lock yourself out, most providers have a "web console" in their control panel.)

### 2.1 Create your personal SSH key (once per PC)

**PC (PowerShell):**

```powershell
ssh-keygen -t ed25519 -C "my-pc"
```

Press Enter to accept the default location (`C:\Users\<Windows user>\.ssh\id_ed25519`). A passphrase is recommended: it protects the key if your PC is stolen. This creates two files: `id_ed25519` (**private, never share**) and `id_ed25519.pub` (public).

> If you already have `id_ed25519`, skip this; don't overwrite it.

### 2.2 First login

Your provider gave you either a `root` password or an `ubuntu` user with a key.

**PC (PowerShell):**

```powershell
ssh root@<VPS_IP>          # or: ssh ubuntu@<VPS_IP>
```

The first time, answer `yes` to the fingerprint question.

### 2.3 Create your own admin user

**VPS** (as root; prefix with `sudo` if you logged in as `ubuntu`):

```bash
adduser <you>              # choose a strong password: sudo will ask for it
usermod -aG sudo <you>     # allow it to run admin commands with sudo
```

### 2.4 Put your public key on the server

**PC (PowerShell)**, as one command:

```powershell
Get-Content $env:USERPROFILE\.ssh\id_ed25519.pub | ssh root@<VPS_IP> "mkdir -p /home/<you>/.ssh && cat >> /home/<you>/.ssh/authorized_keys && chown -R <you>:<you> /home/<you>/.ssh && chmod 700 /home/<you>/.ssh && chmod 600 /home/<you>/.ssh/authorized_keys"
```

This appends your public key to `authorized_keys`: the list of keys allowed to log in as `<you>`. SSH ignores the file unless only its owner can access it, which is what the `chown`/`chmod` part ensures.

**Test in a new terminal:**

```powershell
ssh <you>@<VPS_IP>         # should log in without asking for the account password
sudo whoami                # asks for <you>'s password, then prints: root
```

### 2.5 Disable password and root logins

**VPS** (as `<you>`):

```bash
sudo nano /etc/ssh/sshd_config.d/01-hardening.conf
```

Paste:

```text
PermitRootLogin no
PasswordAuthentication no
KbdInteractiveAuthentication no
```

Save with `Ctrl+O`, `Enter`, then exit with `Ctrl+X`.

> **Why `01-`?** SSH reads the files in this folder alphabetically and **the first value it finds wins**. Some cloud images ship a `50-cloud-init.conf` with `PasswordAuthentication yes`, which would beat a file named `99-...`.

Check the config and apply it:

```bash
sudo sshd -t                     # no output = no errors
sudo systemctl restart ssh
sudo sshd -T | grep -Ei '^(permitrootlogin|passwordauthentication)'   # both must say "no"
```

**Test in a new terminal, before closing the old one:**

```powershell
ssh <you>@<VPS_IP>         # works
ssh root@<VPS_IP>          # must fail with "Permission denied (publickey)"
```

### 2.6 Optional: a shortcut on your PC

Create or edit `C:\Users\<Windows user>\.ssh\config` (no file extension):

```text
Host tankindex
    HostName <VPS_IP>
    User <you>
```

From now on, `ssh tankindex` is enough.

**Done when:** you can log in as `<you>` with your key, `sudo` works, and root/password logins are refused.

📚 [DigitalOcean: Initial server setup with Ubuntu](https://www.digitalocean.com/community/tutorials/initial-server-setup-with-ubuntu) · [What is ssh-keygen](https://www.ssh.com/academy/ssh/keygen)

---

## 3. System updates and firewall

### 3.1 Updates

**VPS:**

```bash
sudo apt update && sudo apt full-upgrade -y
[ -f /var/run/reboot-required ] && sudo reboot      # reboots only if an update needs it
```

Then turn on automatic security updates, so the server patches itself:

```bash
sudo apt install -y unattended-upgrades
sudo dpkg-reconfigure --priority=low unattended-upgrades    # answer "Yes"
```

### 3.2 Firewall (UFW)

**Why:** Only three ports need to be reachable: 22 (SSH), 80 (HTTP, which Let's Encrypt needs and Caddy redirects to HTTPS) and 443 (HTTPS). Everything else gets blocked.

**VPS:**

```bash
sudo ufw allow OpenSSH        # FIRST, or enabling the firewall locks you out
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw allow 443/udp        # HTTP/3
sudo ufw enable
sudo ufw status verbose
```

> **Important Docker caveat:** ports that Docker **publishes** (`ports:` in compose.yaml) bypass UFW. Docker edits the firewall rules itself. That's why only Caddy has `ports:`, and the app's port 3000 is deliberately never published. Keep it that way: never add `ports: - '3000:3000'` to the app.
>
> **Provider firewall:** some providers (Hetzner, AWS, Oracle, ...) also have a firewall in their web panel. If yours does, open 22, 80 and 443 (TCP) and 443 (UDP) there as well.

**Done when:** `sudo ufw status` shows OpenSSH, 80 and 443 as `ALLOW`, and you can still open a new SSH session.

📚 [Ubuntu Server: Firewall](https://ubuntu.com/server/docs/how-to/security/firewalls/) · [UFW wiki](https://wiki.ubuntu.com/UFW) · [Ubuntu: Automatic updates](https://ubuntu.com/server/docs/how-to/software/automatic-updates/) · [Docker: Packet filtering and firewalls](https://docs.docker.com/engine/network/packet-filtering-firewalls/)

---

## 4. Docker and the deploy user

### 4.1 Check Docker

**VPS:**

```bash
docker --version
docker compose version             # must print "Docker Compose version v2..."
sudo systemctl enable --now docker # start Docker automatically after reboots
uname -m                           # CPU architecture
```

- If `docker compose` says *"'compose' is not a docker command"*: you have Docker without the Compose plugin. Install Docker from Docker's own repository, which includes `docker-compose-plugin`, following [Install Docker Engine on Ubuntu](https://docs.docker.com/engine/install/ubuntu/).
- If `uname -m` prints **`aarch64`** (an ARM server): GitHub builds `x86_64` images by default, and they won't run on ARM. In `.github/workflows/deploy.yml`, change the build job's `runs-on: ubuntu-latest` to `runs-on: ubuntu-24.04-arm`. If it prints `x86_64`, nothing to do.

### 4.2 Create the `deploy` user

**What:** A separate user that only GitHub Actions logs in as. It can run Docker, has **no password** (key login only), and **no sudo**.
**Why:** If its key ever leaks, you delete one line in its `authorized_keys`, and your personal account is unaffected.

> Honest caveat: membership in the `docker` group is effectively root-level access, because Docker can mount any folder. That's the usual trade-off on a single-app server. The protection is that the key is used only by GitHub, and only in the deploy job.

**VPS:**

```bash
sudo adduser --disabled-password --gecos "" deploy
sudo usermod -aG docker deploy
sudo -iu deploy                    # become "deploy" (your prompt changes)
mkdir -p ~/tankindex/caddy         # the app's folder: /home/deploy/tankindex
docker run --rm hello-world        # prints "Hello from Docker!"
exit                               # back to <you>
```

> From now on, **manage the app as `deploy`**: `sudo -iu deploy`, then `cd ~/tankindex`. Every `docker compose` command must run inside that folder.

**Done when:** `hello-world` printed its greeting while you were `deploy`.

📚 [Docker: Linux post-installation steps](https://docs.docker.com/engine/install/linux-postinstall/)

---

## 5. The server's .env file

**What:** Store `MONGODB_URI` on the server.
**Why here:** It's the app's only secret. It lives in one file on the server: never in git, never inside the image, and GitHub never sees it.

**VPS:**

```bash
sudo -iu deploy
cd ~/tankindex
nano .env
```

Add one line: the same value as in your local `.env`:

```text
MONGODB_URI=mongodb+srv://USER:PASSWORD@your-cluster.xxxxx.mongodb.net/DBNAME?retryWrites=true&w=majority
```

Rules: no quotes, no spaces around `=`. Special characters in the password must be URL-encoded (Atlas's "Connect" dialog does this for you). `WOT_APP_ID` / `NEXT_PUBLIC_WOT_APP_ID` from your local `.env` aren't used by the code, so leave them out.

Save (`Ctrl+O`, `Enter`, `Ctrl+X`), then make it readable only by `deploy`:

```bash
chmod 600 .env
ls -la            # .env must show: -rw-------
```

> **Recommended:** the app only **reads** from the database. In Atlas → *Database Access* → *Add New Database User*, create a production user (e.g. `tankindex-prod`) with the built-in role **"Only read any database"**, and use *its* username and password here. Even if this URI leaked, nobody could change or delete your data with it.

**Done when:** `cat ~/tankindex/.env` (as `deploy`) shows your URI and `ls -la` shows `-rw-------`.

📚 [Atlas: Configure database users](https://www.mongodb.com/docs/atlas/security-add-mongodb-users/) · [Atlas: Connect to a cluster](https://www.mongodb.com/docs/atlas/connect-to-database-deployment/)

---

## 6. Let the VPS reach MongoDB Atlas

**What:** Atlas blocks every IP address that isn't on its allow list.

1. Atlas → your project → **Security → Network Access** → **Add IP Address**.
2. Enter `<VPS_IP>` (Atlas stores it as `<VPS_IP>/32`) with the comment `tankindex VPS`. Click **Confirm**.
3. If the list contains `0.0.0.0/0` ("allow access from anywhere"), remove it **after** the site works. But first add your home IP with *Add Current IP Address*, or local development stops working. (Home IPs change now and then; just add the new one when they do.)

**Done when:** the VPS IP is listed as **Active**. The real test comes in step 10, when the vehicle pages load.

📚 [Atlas: IP access list](https://www.mongodb.com/docs/atlas/security/ip-access-list/)

---

## 7. Point the domain at the VPS (DNS)

**What:** Tell the internet that `tankindex.eu` and `www.tankindex.eu` mean `<VPS_IP>`.
**Why now:** DNS changes can take from minutes to a few hours to spread, and Caddy can only get a certificate once the domain resolves to your server. Do it early.

At the company where you registered the domain, open its **DNS settings** and create:

| Type | Name / Host | Value | TTL |
| --- | --- | --- | --- |
| A | `@` (means the bare domain) | `<VPS_IP>` | 300 (or "Auto") |
| A | `www` | `<VPS_IP>` | 300 (or "Auto") |

- **Delete** any existing A, AAAA or CNAME records for `@` and `www` (registrars often add "parking page" records).
- **IPv6:** add `AAAA` records only if your VPS has an IPv6 address **and** you know it works. A broken AAAA record makes Let's Encrypt fail, because it prefers IPv6. When in doubt, skip it.

**Check, PC (PowerShell):**

```powershell
Resolve-DnsName tankindex.eu -Server 1.1.1.1
Resolve-DnsName www.tankindex.eu -Server 1.1.1.1
```

Both must return `<VPS_IP>`. (Websites like dnschecker.org show the same from many countries.)

**Done when:** both names resolve to `<VPS_IP>`.

---

## 8. Deploy key and GitHub secrets

**What:** Give GitHub Actions its own SSH key for the `deploy` user, and store the connection details as encrypted secrets.

### 8.1 Create the deploy key

**PC (PowerShell):**

```powershell
ssh-keygen -t ed25519 -C "github-actions-deploy" -f $env:USERPROFILE\.ssh\tankindex_deploy
```

Press **Enter twice for no passphrase**: GitHub has to use the key unattended. This creates `tankindex_deploy` (private) and `tankindex_deploy.pub` (public).

### 8.2 Allow the key to log in as `deploy`

**PC (PowerShell):** show the public key and copy the whole line (it starts with `ssh-ed25519`):

```powershell
Get-Content $env:USERPROFILE\.ssh\tankindex_deploy.pub
```

**VPS:**

```bash
sudo -iu deploy
mkdir -p ~/.ssh && chmod 700 ~/.ssh
nano ~/.ssh/authorized_keys        # paste the line, save, exit
chmod 600 ~/.ssh/authorized_keys
exit
```

**Test, PC (PowerShell):**

```powershell
ssh -i $env:USERPROFILE\.ssh\tankindex_deploy deploy@<VPS_IP> "docker ps"
```

It should print an empty table header (`CONTAINER ID   IMAGE ...`) without asking for a password.

### 8.3 Create the `production` environment and its secrets

On GitHub: **your repo → Settings → Environments → New environment** → name it `production` (exactly; the workflow uses this name) → **Configure environment**.

Under **Environment secrets → Add environment secret**, add:

| Name | Value |
| --- | --- |
| `VPS_HOST` | `<VPS_IP>` |
| `VPS_USER` | `deploy` |
| `VPS_SSH_KEY` | the **entire private key file**, including the `-----BEGIN OPENSSH PRIVATE KEY-----` and `-----END ...-----` lines |
| `VPS_PORT` | *(only if SSH isn't on port 22)* |

To copy the private key to the clipboard, **PC (PowerShell):**

```powershell
Get-Content $env:USERPROFILE\.ssh\tankindex_deploy -Raw | Set-Clipboard
```

Optional settings on the same page:

- **Deployment branches and tags → Selected branches → `main`**: only `main` can deploy.
- **Required reviewers → yourself**: every deploy waits for you to click "Approve". Useful if you want to batch changes; skip it if you want fully automatic deploys.

> Environment secrets are only given to jobs that declare `environment: production`, which here is only the deploy job. The test and build jobs, and pull requests, never see them.
>
> **`GITHUB_TOKEN`** (used for GHCR) needs no setup. GitHub creates a fresh, short-lived token for every run automatically.

**Done when:** the `production` environment shows `VPS_HOST`, `VPS_USER` and `VPS_SSH_KEY`.

📚 [Using secrets in GitHub Actions](https://docs.github.com/en/actions/security-for-github-actions/security-guides/using-secrets-in-github-actions) · [Managing environments for deployment](https://docs.github.com/en/actions/managing-workflow-runs-and-deployments/managing-deployments/managing-environments-for-deployment)

---

## 9. The workflow, explained

Open `.github/workflows/deploy.yml` next to this section.

### Triggers (`on:`)

| Event | What happens |
| --- | --- |
| `push` to `main` | test → build → deploy → check |
| `pull_request` | test only (a quick check that your branch doesn't break anything) |
| `workflow_dispatch` | adds a **Run workflow** button in the Actions tab, to redeploy without a new commit |

### Job 1: `test` (Lint & test)

Runs on a fresh Ubuntu machine GitHub provides (`runs-on: ubuntu-latest`):

1. `actions/checkout`: downloads your code.
2. `actions/setup-node` with `node-version: 26.15.1` and `cache: npm`: installs Node.js and reuses npm's download cache between runs.
3. `actions/cache` for `~/.cache/mongodb-binaries`: your DB tests use `mongodb-memory-server`, which downloads a MongoDB binary. The cache keeps it between runs.
4. `npm ci`: a clean install exactly as written in `package-lock.json`.
5. `npm run lint` and `npm test`: if either fails, the run stops and **nothing is deployed**.

### Job 2: `build` (Build & push Docker image)

- `needs: test`: runs only after `test` succeeds.
- `if: github.ref == 'refs/heads/main'`: only for `main`, so pull requests stop after `test`.
- `permissions: packages: write`: lets this job's `GITHUB_TOKEN` push to GHCR.

Steps: set up **Buildx** (Docker's modern builder), log in to `ghcr.io`, then `docker/metadata-action` picks two tags:

- `latest`: what the server runs.
- `sha-1a2b3c4`: the short commit hash, so every version stays available for rollbacks.

Finally `docker/build-push-action` builds the `Dockerfile` and pushes both tags. `cache-from/cache-to: type=gha` stores the Docker layers in GitHub's cache, so the next build reuses unchanged layers (for example the `npm ci` layer).

You'll see the images at `https://github.com/nagytommy76?tab=packages` → **worldoftanksindex**. The metadata action adds a label that **links the package to this repo**, so the workflow can use it even if the package is private.

### Job 3: `deploy` (Deploy to VPS)

- `environment: production`: unlocks the secrets from step 8 and shows deployments on the repo's main page.
- `concurrency: production` with `cancel-in-progress: false`: two deploys never overlap. A newer one waits for the running one to finish.
- `permissions: packages: read`: the token may only download the image.

Steps:

1. **`appleboy/scp-action`** copies `compose.yaml` and `caddy/Caddyfile` to `~/tankindex` on the server. That way, changes to those files deploy like code changes.
2. **`appleboy/ssh-action`** logs in as `deploy` and runs:

   ```bash
   set -e                                   # stop at the first failing command
   cd ~/tankindex
   echo "$GHCR_TOKEN" | docker login ghcr.io -u "$GHCR_USER" --password-stdin
   docker compose pull                      # download the new "latest" image
   docker compose up -d --remove-orphans    # replace containers whose image changed
   docker logout ghcr.io
   docker compose exec -T caddy caddy reload --config /etc/caddy/Caddyfile   # apply Caddyfile changes, no downtime
   docker image prune -f                    # delete the old image
   ```

   The token passed as `GHCR_TOKEN` is the run's own temporary `GITHUB_TOKEN`, valid only while the job runs. The server therefore never stores a long-lived GitHub password.

3. **Check that the site responds**: `curl` requests `https://tankindex.eu` up to 10 times, 5 seconds apart. If it never gets a successful answer, the run turns red and you'll get an email.

> During `docker compose up -d` the app restarts, so the site is unavailable for a few seconds. That's normal for a single-server setup.

📚 [GitHub Actions docs](https://docs.github.com/en/actions) · [Workflow syntax](https://docs.github.com/en/actions/writing-workflows/workflow-syntax-for-github-actions) · [Publishing Docker images](https://docs.github.com/en/actions/use-cases-and-examples/publishing-packages/publishing-docker-images) · [Working with the Container registry](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry) · [docker/metadata-action](https://github.com/docker/metadata-action) · [appleboy/ssh-action](https://github.com/appleboy/ssh-action) · [appleboy/scp-action](https://github.com/appleboy/scp-action)

---

## 10. The first deploy

### Checklist before pushing

- [ ] Step 2: SSH key login works, root/password logins disabled
- [ ] Step 3: UFW allows 22, 80, 443 (plus your provider's firewall, if it has one)
- [ ] Step 4: `docker compose version` works, `deploy` user exists, `~/tankindex` exists
- [ ] Step 5: `/home/deploy/tankindex/.env` contains `MONGODB_URI`
- [ ] Step 6: VPS IP is on the Atlas Network Access list
- [ ] Step 7: `tankindex.eu` and `www.tankindex.eu` resolve to `<VPS_IP>`
- [ ] Step 8: `production` environment has `VPS_HOST`, `VPS_USER`, `VPS_SSH_KEY`

### Push

**PC (PowerShell):**

```powershell
git push origin main
```

Open **GitHub → your repo → Actions** and click the running **CI/CD** workflow. You'll see the three jobs light up one after another. Click a job to see each step's live log. A typical first run takes about 2 min (test), 3–6 min (build; later builds are faster thanks to the cache) and 1 min (deploy).

### Check on the server

**VPS:**

```bash
sudo -iu deploy
cd ~/tankindex
docker compose ps                  # both "app" and "caddy" should be "Up"
docker compose logs app            # should end with "✓ Ready in ...ms"
docker compose logs caddy | grep -i "certificate obtained"
```

### Check in the browser

- <https://tankindex.eu> loads and shows a padlock (valid certificate).
- <http://tankindex.eu> redirects to `https://`.
- <https://www.tankindex.eu> redirects to <https://tankindex.eu>.
- A vehicle page loads, for example a tech-tree list → any tank. That proves the database connection works.
- <https://tankindex.eu/sitemap.xml> lists vehicle pages (thousands of `<loc>` entries).

**Done when:** the whole run is green ✔ and all the browser checks pass. **Congratulations: you have CI/CD.** 🎉

---

## 11. Day-to-day operations

### The everyday flow

Change code → commit → `git push origin main` → about 5 minutes later it's live. For bigger changes, work on a branch and open a pull request first: the `test` job checks it, and merging it deploys.

### Command cheat sheet

**VPS** (as `deploy`, inside `~/tankindex`):

| Task | Command |
| --- | --- |
| Container status | `docker compose ps` |
| Follow app logs live (`Ctrl+C` stops following) | `docker compose logs -f app` |
| Last 100 Caddy log lines | `docker compose logs --tail 100 caddy` |
| Restart the app | `docker compose restart app` |
| CPU / memory per container | `docker stats` (`Ctrl+C` to exit) |
| Disk usage by Docker | `docker system df` |
| Stop everything | `docker compose down` (volumes and certificates are kept) |
| Start everything | `docker compose up -d` |

### Changing an environment variable

Edit `.env`, then recreate the app container so it reads the new value:

```bash
nano .env
docker compose up -d --force-recreate app
```

### Redeploying without a code change

GitHub → Actions → **CI/CD** → **Run workflow** → branch `main`.

### Rolling back a bad deploy

- **Simplest:** undo the commit and push. CI deploys the fixed state:

  ```powershell
  git revert HEAD
  git push origin main
  ```

- **Without touching git:** GitHub → Actions → open the **last good run** → **Re-run all jobs**. It rebuilds that older commit and deploys it. Your next push deploys the newest code again.

### Reboots and updates

Security updates install themselves (step 3). Every few weeks, log in and run `sudo apt update && sudo apt full-upgrade -y`, then `sudo reboot` if `/var/run/reboot-required` exists. Both containers start again by themselves. Check with `docker compose ps` a minute later.

### Optional: protect `main`

GitHub → Settings → **Rules → Rulesets** → new branch ruleset for `main` → require the status check **"Lint & test"** (and pull requests, if you want). Broken code then can't even reach `main`.

📚 [About rulesets](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets)

---

## 12. After going live

1. **Google Search Console**: add `tankindex.eu` as a *Domain* property (verify it with a DNS TXT record at your registrar), then under *Sitemaps* submit `https://tankindex.eu/sitemap.xml`. `robots.txt` already points crawlers to it.
2. **Uptime monitoring**: create a free UptimeRobot monitor for `https://tankindex.eu` (HTTP check every 5 minutes, email alert), so you hear about outages before your visitors do.
3. **Database safety**: if your Atlas tier has no automatic backups, an occasional `mongodump` (or re-running your XML → JSON → MongoDB pipeline) is your recovery plan.
4. **Remove `0.0.0.0/0`** from Atlas Network Access, if it's still there (step 6).

📚 [Google Search Console](https://search.google.com/search-console/about) · [UptimeRobot](https://uptimerobot.com/)

---

## 13. Troubleshooting

Start with the red step's log in the Actions tab. On the server, start with `docker compose ps` and `docker compose logs app` / `docker compose logs caddy`.

| Symptom | Likely cause → fix |
| --- | --- |
| **`ssh: handshake failed` / `Permission denied (publickey)`** in the scp or ssh step | `VPS_SSH_KEY` must be the **private** key, complete with its BEGIN/END lines. Check that the public key is in `/home/deploy/.ssh/authorized_keys`, that the folder is `700` and the file `600`, both owned by `deploy`, and that `VPS_USER` is `deploy`. Re-test with step 8.2's `ssh -i ...` command. |
| **`dial tcp ...: i/o timeout`** in the scp or ssh step | Wrong `VPS_HOST`, or port 22 blocked by your provider's firewall. Some providers block SSH from abroad: check their panel. |
| **`denied` / `unauthorized` / `installation not allowed to Write`** when pushing the image | The package already existed and isn't linked to this repo. GitHub → your Packages → *worldoftanksindex* → **Package settings → Manage Actions access** → add this repo with **Write**. |
| **`unauthorized` / `denied` during `docker compose pull`** on the server | Same fix as above (the repo needs at least **Read** access to the package). |
| **`exec format error`** in `docker compose logs app` | ARM server running an x86 image. See step 4.1 (`runs-on: ubuntu-24.04-arm`). |
| **Browser shows `502 Bad Gateway`** | Caddy works, but the app doesn't answer. Check `docker compose ps` and `docker compose logs app`. |
| **App log: `Please define the MONGODB_URI environment variable`** | `.env` is missing, misspelled, or not in `/home/deploy/tankindex`. Fix it (step 5), then `docker compose up -d --force-recreate app`. |
| **App log: `MongoServerSelectionError`**, or vehicle pages show an error | The VPS IP isn't in Atlas Network Access (step 6), or the username/password in the URI is wrong. |
| **Caddy log: `challenge failed`, `NXDOMAIN`, `timeout during connect`**; the browser shows a certificate warning | DNS doesn't point at the VPS yet (step 7), or ports 80/443 are blocked (UFW or the provider's firewall). Fix the cause, then `docker compose restart caddy`. Don't restart in a loop: Let's Encrypt limits failed attempts per hour. |
| **Everything green except "Check that the site responds"** | Usually the certificate on the first deploy. Check `docker compose logs caddy`, fix DNS or the firewall, then **Re-run failed jobs**. |
| **`npm ci` fails in the test job** | `package-lock.json` is out of sync with `package.json`. Run `npm install` locally and commit `package-lock.json`. |
| **`'compose' is not a docker command`** | Compose plugin missing. See step 4.1. |
| **`permission denied while trying to connect to the Docker daemon socket`** | That user isn't in the `docker` group. Run `sudo usermod -aG docker <user>`, then log out and back in. |
| **Disk full** | `docker system df`, then `docker image prune -a` (deletes unused images). **Never** run `docker volume prune` or `docker system prune --volumes`: that deletes the certificates and the image cache. |

---

## 14. Resources

### Next.js

- [How to self-host your Next.js application](https://nextjs.org/docs/app/guides/self-hosting)
- [Official Next.js Docker example](https://github.com/vercel/next.js/tree/canary/examples/with-docker): the basis of this `Dockerfile`

### Docker

- [Docker: Get started](https://docs.docker.com/get-started/)
- [Install Docker Engine on Ubuntu](https://docs.docker.com/engine/install/ubuntu/)
- [Linux post-installation steps](https://docs.docker.com/engine/install/linux-postinstall/)
- [Docker Compose](https://docs.docker.com/compose/)
- [Packet filtering and firewalls](https://docs.docker.com/engine/network/packet-filtering-firewalls/): why published ports bypass UFW

### Caddy

- [Reverse proxy quick-start](https://caddyserver.com/docs/quick-starts/reverse-proxy)
- [Automatic HTTPS](https://caddyserver.com/docs/automatic-https)
- [`reverse_proxy` directive](https://caddyserver.com/docs/caddyfile/directives/reverse_proxy)

### GitHub Actions and GHCR

- [GitHub Actions documentation](https://docs.github.com/en/actions)
- [Workflow syntax](https://docs.github.com/en/actions/writing-workflows/workflow-syntax-for-github-actions)
- [Publishing Docker images](https://docs.github.com/en/actions/use-cases-and-examples/publishing-packages/publishing-docker-images)
- [Working with the Container registry](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry)
- [Package access control and visibility](https://docs.github.com/en/packages/learn-github-packages/configuring-a-packages-access-control-and-visibility)
- [Using secrets in GitHub Actions](https://docs.github.com/en/actions/security-for-github-actions/security-guides/using-secrets-in-github-actions)
- [Managing environments for deployment](https://docs.github.com/en/actions/managing-workflow-runs-and-deployments/managing-deployments/managing-environments-for-deployment)
- [About rulesets](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets)
- [docker/metadata-action](https://github.com/docker/metadata-action) · [appleboy/ssh-action](https://github.com/appleboy/ssh-action) · [appleboy/scp-action](https://github.com/appleboy/scp-action)

### Ubuntu server

- [DigitalOcean: Initial server setup with Ubuntu](https://www.digitalocean.com/community/tutorials/initial-server-setup-with-ubuntu)
- [What is ssh-keygen](https://www.ssh.com/academy/ssh/keygen)
- [Ubuntu Server: Firewall](https://ubuntu.com/server/docs/how-to/security/firewalls/) · [UFW wiki](https://wiki.ubuntu.com/UFW)
- [Ubuntu Server: Automatic updates](https://ubuntu.com/server/docs/how-to/software/automatic-updates/)

### MongoDB Atlas

- [IP access list](https://www.mongodb.com/docs/atlas/security/ip-access-list/)
- [Configure database users](https://www.mongodb.com/docs/atlas/security-add-mongodb-users/)
- [Connect to a cluster](https://www.mongodb.com/docs/atlas/connect-to-database-deployment/)

### After launch

- [Google Search Console](https://search.google.com/search-console/about)
- [UptimeRobot](https://uptimerobot.com/)
