# Beerly

Beerly is a student-focused app for discovering bars, the beers they serve, and reviews of both.

This README is shared by the two repositories and is identical in both:

| Part | Repository folder | Stack |
| --- | --- | --- |
| Backend (REST API) | `beerly-backend` | NestJS 12, TypeORM, PostgreSQL, JWT auth |
| Frontend (mobile app) | `beerly-frontend` | Expo / React Native, Expo Router, TypeScript |

Production API: <https://beerly-backend-production.up.railway.app> (hosted on Railway, see `railway.json`).

## Try the app (Android)

Install the distributed Android build from EAS:

<https://expo.dev/accounts/sophiaanina/projects/Beerly/builds/f00ea470-214d-4130-a6d0-09f2a5565a44>

1. Open the link on your Android phone and tap **Install** (or scan the QR code on the page).
2. Allow installing from this source if Android asks.
3. Open Beerly. The build talks to the deployed Railway backend, so no local setup is needed.

If the link says you have no access, ask the project owner (`sophiaanina` on Expo) to add you to the project.

## Prerequisites

- Node.js 22.12+ (the Nest packages need `require(esm)` support)
- npm
- Docker Desktop, or a local PostgreSQL 17 instance (backend only)
- For the app: an Android emulator (Android Studio) or the Android build above. An Expo account is only needed for EAS builds.

## Running in development

Clone both repositories side by side, then set up the backend first.

### 1. Backend (`beerly-backend`)

```bash
cd beerly-backend
npm install
cp .env.example .env      # PowerShell: Copy-Item .env.example .env
```

Fill in `.env`:

| Variable | Purpose |
| --- | --- |
| `JWT_SECRET` | Secret used to sign login tokens (any long random string locally) |
| `DB_TYPE`, `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_DATABASE` | PostgreSQL connection (defaults: `postgres`, `localhost`, `5432`) |
| `GEOAPIFY_API_KEY` | Geoapify API key for address and place lookups |
| `APP_URL` | Public base URL of the API, used in emailed links |
| `MAIL_FROM`, `RESEND_API_KEY` | Sender address and Resend key for emails (password reset) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | SMTP settings, present in the example file |
| `PORT` | Optional, defaults to `3000` |

Never commit `.env`; it is git-ignored. Use your own database password rather than the one in the example file.

Start a database, then the API:

```bash
# Option A: just PostgreSQL in Docker
docker run --name beerly-db -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=<your-password> -e POSTGRES_DB=postgres -p 5432:5432 -d postgres:17

# Start the API with hot reload on http://localhost:3000
npm run start:dev
```

Tables are created automatically on startup (TypeORM `synchronize: true`), so no migrations are needed.

Option B, the full production-like stack (PostgreSQL + API + Caddy HTTPS proxy): `docker compose up --build`. The Caddyfile is configured for the production domain, so use Option A for normal local work.

Backend scripts:

| Command | Description |
| --- | --- |
| `npm run start:dev` | Run with file watching |
| `npm run build` / `npm run start:prod` | Compile to `dist/` and run it |
| `npm run lint` | Lint with oxlint |
| `npm run format` | Format with Prettier |
| `npm test` | Unit tests (Jest) |
| `npm run test:e2e` | End-to-end tests |

### 2. Frontend (`beerly-frontend`)

```bash
cd beerly-frontend
npm install
```

Create `.env` with:

```
EXPO_PUBLIC_API_URL=
EXPO_PUBLIC_GEOAPIFY_TOKEN=<your Geoapify key>
EXPO_PUBLIC_DATAFORSYNINGEN_TOKEN=<your Dataforsyningen token>
```

`EXPO_PUBLIC_API_URL` is optional. When empty, the app uses the deployed backend at `https://beerly-backend-production.up.railway.app`. To use your local backend, set it to:

- Android emulator: `http://10.0.2.2:3000`
- Physical device on the same Wi-Fi: `http://<your-computer-LAN-IP>:3000` (allow port 3000 through your firewall)

Restart Expo with `npx expo start -c` after changing `.env`, since `EXPO_PUBLIC_*` values are inlined at build time.

The app uses native modules (location, secure store, etc.), so **Expo Go is not enough**; use a development build:

```bash
# Option A: build and run locally on an emulator/connected device (needs Android Studio / SDK)
npm run android

# Option B: build a development client in the cloud, install it, then start Metro
npm install -g eas-cli
eas login
eas build --profile development --platform android
npx expo start --dev-client
```

Open the installed development client and connect to the Metro server (scan the QR code or pick it from the list).

Frontend scripts:

| Command | Description |
| --- | --- |
| `npm start` | Start the Metro dev server |
| `npm run android` | Build and run the Android app locally |
| `npm run web` | Run the web version |
| `npm run lint` | Lint with the Expo ESLint config |

## Testing the full flow locally

1. Start PostgreSQL and `npm run start:dev` in `beerly-backend`.
2. Set `EXPO_PUBLIC_API_URL` in `beerly-frontend/.env` to your local address (see above).
3. Start the app (`npm run android` or `npx expo start --dev-client`).
4. Register a user in the app and watch the backend terminal for the incoming requests.

## Builds (EAS profiles in `beerly-frontend/eas.json`)

| Profile | Use |
| --- | --- |
| `development` | Development client, internal distribution |
| `preview` | Internal test build |
| `production` | Store release, auto-incremented version |

```bash
eas build --profile preview --platform android
```

## Deployment

- Backend: Docker image built from `Dockerfile`, deployed to Railway (`railway.json`) with PostgreSQL. Set the environment variables from the table above in the Railway service.
- Frontend: built with EAS Build and distributed through the Expo build link above.

## Troubleshooting

- **App can't reach local API on emulator**: use `10.0.2.2`, not `localhost`.
- **Backend fails to start**: check PostgreSQL is running and the `DB_*` values in `.env` match it.
- **Changed `.env` but nothing happens in the app**: restart Metro with `npx expo start -c`.
- **Map or address search is empty**: the Geoapify / Dataforsyningen tokens are missing in `.env`.
