# AccessPulse

AccessPulse is a community accessibility-reporting application. The repository contains an Express/Mongoose API in `server/` and a React/Vite client in `client/`.

## Requirements

- Node.js 20 or newer
- npm
- MongoDB configured as a replica set (MongoDB Atlas deployments support transactions)

Report status updates write the report and its status event in one MongoDB transaction. A standalone MongoDB server without transaction support cannot run that workflow.

## Local setup

1. Install server dependencies:

   ```sh
   npm install --prefix server
   ```

2. Copy `server/.env.example` to `server/.env` and set `MONGODB_URI` and a long, random `JWT_SECRET`. Keep `.env` local; never commit credentials.
3. Install client dependencies:

   ```sh
   npm install --prefix client
   ```

4. Copy `client/.env.example` to `client/.env.local` if the API is not at `http://localhost:5000/api`, then set `VITE_API_BASE_URL`.
5. In separate terminals, start the API and client:

   ```sh
   npm run dev --prefix server
   npm run dev --prefix client
   ```

   The API defaults to port 5000 and the Vite client to port 5173. Configure `CORS_ORIGINS` to include the client origin when using a different address.

## Accounts and test data

Register a regular account through the client. There is no seed-data script or public admin-registration flow. To grant administrator access, an authorized database operator must promote a trusted account in the intended environment; never expose database credentials or add a public role-change endpoint.

Reports can be created through the client or the authenticated API. See [API documentation](docs/api.md) for request fields and authorization behavior.

## Checks

Run the mock-backed server tests, frontend tests, production build, and dependency audits:

```sh
npm test --prefix server
npm run test --prefix client
npm run build --prefix client
npm audit --prefix server
npm audit --prefix client
```

The automated API tests mock model operations and do not connect to MongoDB. They do not verify Atlas transaction behavior, a live browser session, or deployment. Use a disposable non-production replica-set database for manual transaction checks.

## Deployment

No hosting provider or deployment configuration is selected in this repository. A deployment must provide the server environment variables, a transaction-capable MongoDB deployment, a trusted `CORS_ORIGINS` allowlist, and a client `VITE_API_BASE_URL` pointing to the deployed API. Build the client with `npm run build --prefix client`; the output is written to the ignored `client/dist/` directory.
