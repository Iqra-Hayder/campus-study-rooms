# Campus Study Rooms

CSC337 Advanced Web Technologies, lab final term exam.
**Iqra Hayder, FA23-BCS-036.** Campus Resource Booking Service, variant 2: study rooms (A), bookings (B),
and `409` when a time slot overlaps.

## Live

- Site: https://campus-study-rooms.vercel.app
- Health check: https://campus-study-rooms.vercel.app/api/health
- Booking API: https://campus-study-rooms-api.vercel.app/api/v1/resources

## What is in the repository

| Folder | Contents |
|--------|----------|
| `app/`, `components/`, `lib/`, `middleware.ts` | Next.js 15 App Router frontend (TypeScript, Tailwind CSS) |
| `api-service/` | The booking API: plain Node.js, no dependencies, deployed as its own Vercel project |
| `__tests__/`, `e2e/` | Jest tests (2 component tests and the API tests), Playwright end-to-end test |
| `evidence/` | Test screenshot, correlation id logs, page screenshots |

See [DECISIONS.md](DECISIONS.md) for the rendering strategy of each page.

## Run it locally

Needs Node.js 22 and Google Chrome (used by the end-to-end test).

```bash
npm install
cp .env.example .env.local   # then set NEXTAUTH_SECRET to any long random string
npm run api                  # terminal 1: booking API on port 4000
npm run dev                  # terminal 2: site on port 3000
```

Test users: `student1` / `pass1234` (student) and `staff1` / `pass1234` (staff).

## Tests

```bash
npm test
```

Runs Jest (the 2 component tests and the API tests), then the Playwright test. Playwright starts both servers itself.

## Booking API

The endpoints follow the table in the exam paper. One was added: `GET /api/v1/bookings` (staff only), because the
staff page needs a list of bookings to act on. Data is held in memory, so bookings reset when the server restarts
(on Vercel, after a period with no traffic). Status moves forward only: `pending`, `approved`, `completed`.

## Health and logging

- `GET /api/health` returns `status`, `uptime`, `timestamp` and `dependencies.api`. It answers `503` when the
  booking API cannot be reached.
- The middleware reads `x-correlation-id` (or creates one), returns it in the response header and forwards it to the
  API. Every pino log line for the request carries it. See [evidence/logs.txt](evidence/logs.txt).

## Environment variables

| Project | Name | Purpose |
|---------|------|---------|
| Site | `API_BASE_URL` | Address of the booking API |
| Site | `NEXTAUTH_SECRET` | Encrypts the session cookie |
| API | `API_JWT_SECRET` | Signs access tokens (required on Vercel) |

No real values are committed.
