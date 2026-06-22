# Trao AI Travel Planner Backend

Production-oriented Node.js, Express, TypeScript, MongoDB, and Mongoose backend.

## Scripts

```bash
npm install
npm run dev
npm run typecheck
npm run build
npm start
```

## API Base

```text
/api/v1
```

## Health Check

```text
GET /api/v1/health
```

## Core Endpoints

```text
POST /api/v1/auth/register
POST /api/v1/auth/login

POST /api/v1/trips/generate
POST /api/v1/trips/generate/day
POST /api/v1/trips/generate/packing-list
POST /api/v1/trips
GET /api/v1/trips
GET /api/v1/trips/:id
PUT /api/v1/trips/:id
DELETE /api/v1/trips/:id
```

AI generation endpoints require authentication. They validate the request, build
a safe compact travel context, call the centralized Gemini service with
structured JSON output, retry transient failures, enforce request timeouts, and
validate generated JSON before returning it.

Use `POST /api/v1/trips/generate` for a full trip draft, `POST
/api/v1/trips/generate/day` for one itinerary day, and `POST
/api/v1/trips/generate/packing-list` for packing-list-only generation. Save a
reviewed full trip draft with `POST /api/v1/trips`.

## Environment

Create a `.env` file from `.env.example` before starting the server. Keep real
secrets in `.env` locally and in your deployment provider's environment
variable manager, never in `.env.example`.

Required runtime variables are validated at startup in `src/config/env.ts`.
The application fails immediately when required configuration is missing or
invalid.







