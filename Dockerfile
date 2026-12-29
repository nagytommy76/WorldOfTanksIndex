# syntax=docker/dockerfile:1

# Production image for the World of Tanks Index (Next.js "standalone" output).
# Based on the official example: https://github.com/vercel/next.js/tree/canary/examples/with-docker
# Every stage starts from the same small Debian-based Node.js image.
ARG NODE_VERSION=26.15.1-slim

# ---------- 1. deps: install node_modules ----------
FROM node:${NODE_VERSION} AS deps
WORKDIR /app
# mongodb-memory-server (a test-only devDependency) would otherwise download a ~100 MB MongoDB binary here
ENV MONGOMS_DISABLE_POSTINSTALL=1
# Copy only the package files first, so this layer stays cached until the dependencies change
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci

# ---------- 2. builder: compile the app ----------
FROM node:${NODE_VERSION} AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Build Next.js application
# If you want to speed up Docker rebuilds, you can cache the build artifacts
# by adding: --mount=type=cache,target=/app/.next/cache
# This caches the .next/cache directory across builds, but it also prevents
# .next/cache/fetch-cache from being included in the final image, meaning
# cached fetch responses from the build won't be available at runtime.

# No secrets are needed here: pages render at request time (force-dynamic), when MONGODB_URI is set
RUN npm run build

# ---------- 3. runner: the image that actually runs on the server ----------
FROM node:${NODE_VERSION} AS runner
WORKDIR /app
ENV NODE_ENV=production

# Next.js collects completely anonymous telemetry data about general usage.
# Learn more here: https://nextjs.org/telemetry
ENV NEXT_TELEMETRY_DISABLED=1

ENV PORT=3000
# Listen on every network interface, so Caddy (another container) can reach the app
ENV HOSTNAME=0.0.0.0

COPY --from=builder /app/public ./public
# The standalone folder holds server.js and the minimal node_modules it needs
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static
# Writable folder for Next.js's optimized-image cache (compose.yaml mounts a volume here)
RUN mkdir -p .next/cache && chown node:node .next/cache

# Never run the app as root: "node" is a non-root user built into the Node.js image
USER node
EXPOSE 3000
CMD ["node", "server.js"]
