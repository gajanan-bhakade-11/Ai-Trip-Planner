# Tripp.AI

Tripp.AI is an AI-powered trip-planning application. Travelers can generate personalized itineraries, review destination research and mapped activities, and manage saved trips and trip-coin transactions. The project includes a React web client and a TypeScript/Express API.

## Features

- Google sign-in using Firebase Authentication
- AI-assisted destination research and itinerary generation
- Activity location lookup and map-ready itinerary data
- Saved trips, trip-coin balance, and transaction history
- Razorpay payment integration for purchasing trip coins
- Admin dashboard for users, trips, payments, and travel packages
- Redis caching and PostgreSQL persistence

## Application structure

```text
client/   React, TypeScript, Vite frontend
server/   Express, TypeScript, Prisma API
```

The backend runs the trip-generation workflow using LangGraph, Google Gemini, and Tavily. PostgreSQL stores application data; Redis is used for caching. Firebase Admin verifies sign-in tokens.

## Prerequisites

- Node.js 22.12 or later and npm
- PostgreSQL
- Redis
- Firebase project configured for Google Authentication
- API credentials for the integrations you plan to use

## Local development

### 1. Configure the backend

Create `server/.env` and set the variables below. Use actual service URLs and credentials in your local environment; do not commit this file.

```dotenv
PORT=5000
DATABASE_URL=
DIRECT_URL=
REDIS_URL=
CLIENT_URL=http://localhost:5173

SECURE=false
SAME_SITE=lax

GOOGLE_API_KEY=
GOOGLE_MODEL=gemini-2.5-flash
TAVILY_API_KEY=
GEOAPIFY_API_KEY=

FIREBASE_PROJECT_ID=
FIREBASE_CLIENT_EMAIL=
FIREBASE_PRIVATE_KEY=

RAZORPAY_KEY_ID=
RAZORPAY_KEY_SECRET=

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

`DATABASE_URL` is used by the running API. `DIRECT_URL` is used by Prisma's CLI and configuration. Configure both for the same database; use the provider's direct connection URL for `DIRECT_URL`. The Firebase private key may be entered with literal `\n` sequences; the backend converts them to line breaks.

### 2. Install dependencies and apply migrations

In a terminal:

```powershell
cd server
npm.cmd install
npx.cmd prisma migrate deploy
```

`migrate deploy` applies the migrations already in `server/prisma/migrations`. When developing a schema change, create a migration with `npx.cmd prisma migrate dev --name describe-change`.

### 3. Start the API

```powershell
cd server
npm.cmd run dev
```

The API listens on `http://localhost:5000`. Check `http://localhost:5000/health` for the health response.

### 4. Configure and start the frontend

Create `client/.env`:

```dotenv
VITE_API_URL=http://localhost:5000
VITE_FIREBASE_API_KEY=
```

Then in a second terminal:

```powershell
cd client
npm.cmd install
npm.cmd run dev
```

Open `http://localhost:5173`. The Firebase browser configuration in `client/src/lib/firebase.ts` must correspond to the Firebase project used by the backend.

If PowerShell blocks `npm` or `npx` scripts due to its execution policy, use the `.cmd` forms shown above.

## Useful commands

Run these commands from the corresponding `client` or `server` directory.

| Area | Command | Purpose |
| --- | --- | --- |
| Client | `npm run dev` | Start the Vite development server |
| Client | `npm run build` | Type-check and create the production bundle |
| Client | `npm run lint` | Run ESLint |
| Server | `npm run dev` | Start the API with watch mode |
| Server | `npm run build` | Generate the Prisma client and compile TypeScript |
| Server | `npm start` | Start the compiled API |
| Server | `npx prisma migrate deploy` | Apply committed migrations |

## API overview

The API is served from `/api`. Most routes require authentication.

| Route prefix | Purpose |
| --- | --- |
| `/api/auth` | Google sign-in, current user, and logout |
| `/api/trips` | Generate, list, retrieve, and delete trips |
| `/api/coins` | Trip-coin transaction history |
| `/api/payments` | Create and verify Razorpay payments |
| `/api/admin` | Admin statistics, users, trips, payments, and packages |

## Deploying to Render

Deploy the backend and frontend as separate Render services.

### Backend web service

1. Connect the GitHub repository and create a **Web Service** with `server` as its root directory. The server directory contains a Dockerfile.
2. Before deploying, remove the hard-coded database URL from `server/Dockerfile`. Prisma generation needs `DIRECT_URL` during the Docker build; use a non-secret build-only placeholder there. Provide the actual database URL to the running service through Render environment variables.
3. If a database credential was ever committed or pushed, rotate it with the provider. Removing it from the latest file does not erase it from Git history.
4. Create or select PostgreSQL and Redis services. Add the backend variables listed in the local setup section to the Render service's Environment settings. Render supplies `PORT`.
5. Set `CLIENT_URL` to the exact deployed frontend origin, such as `https://your-client.onrender.com`. The API uses `CLIENT_URL` for both CORS and request-origin validation.
6. Configure `SECURE=true` and `SAME_SITE=none` for the production auth cookie.
7. Run `npx prisma migrate deploy` as the pre-deploy command when available. Otherwise, run it once from the deployed service shell after supplying `DIRECT_URL`.

### Frontend static site

1. Create a **Static Site** from the same repository with `client` as its root directory.
2. Set the build command to `npm install && npm run build` and the publish directory to `dist`.
3. Add `VITE_API_URL` with the deployed backend origin (for example, `https://your-api.onrender.com`) and set `VITE_FIREBASE_API_KEY`.
4. Add a rewrite rule from `/*` to `/index.html` so client-side routes work when refreshed.
5. Add the deployed frontend domain to Firebase Authentication's authorized domains.
6. Update the backend's `CLIENT_URL` with the frontend's final URL and redeploy the backend.

Keep all production credentials in Render's environment settings, not in source files or the Docker image.

## Security notes

- Never commit `.env` files, API keys, service-account private keys, or database credentials.
- Rotate credentials immediately if they have been committed or otherwise exposed.
- The frontend Firebase API key is a browser configuration value; secure Firebase access with the provider's authorization settings and rules.

## License

No license file is currently included. Contact the repository owner before redistributing or reusing this project.
