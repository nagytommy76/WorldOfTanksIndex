### Data flow

- `dbConnect()` (`src/lib/ConnectDB.ts`) reads `MONGODB_URI` and caches the Mongoose connection promise on `globalThis`, so each server instance opens one connection.
- **Server components query MongoDB directly** and never call `/api` over HTTP. Shared queries live in `src/lib/queries/vehicles.ts` (`getVehicleList(category, nation)`, `getVehicleDetails(tank_id, tank_name)`); `src/lib/getHeaderData.ts` and `PopularTanks` follow the same pattern. Results passed to client components go through `toPlain()` (JSON round trip), because `ObjectId`s cannot cross the server/client boundary.
- **API routes** in `app/api/**/route.ts` are thin wrappers around the same queries (or query the Mongoose models in `src/models/` directly) and serve client-side requests.
- Client-side data (devices, battle boosters, crew skills, field modifications, search) goes through TanStack Query hooks using the axios instance in `src/Providers/AxiosProvider.tsx`, whose `baseURL` is the relative `/api`, so it works on any origin.
- Mastery and Marks of Excellence data come from the external poliroid.me API (`src/lib/getPoliroid.ts`).
