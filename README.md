# RepairProof

RepairProof helps repair shops collect customer approval. The first feature provides mechanic registration and sign-in.

## Local setup

Use Node.js 24 and a running local MongoDB instance. Run `npm ci` in both `server` and `client`. On first setup, copy `server/.env.example` to `server/.env`. Set JWT_SECRET to a private random value (generate one with `openssl rand -hex 32`) and check MONGODB_URI.

Run `npm run dev` in each directory in separate terminals. Open http://localhost:5173 and choose **Create mechanic account**. The client proxies API calls to port 4000.

## Mechanic authentication

POST /api/auth/register and POST /api/auth/login accept JSON with email and password and return an eight-hour bearer token. GET /api/auth/me requires the token in the Authorization header and returns the signed-in email.

Run `npm run build` in each directory and `npm run lint` in the client.
