# Karyashala

Karyashala gives teams one place to plan work and create together. Organize a
team in a workspace, collaborate on shared documents, and keep tasks moving on
a real-time board.

## What’s included

- Email and password authentication, with Google sign-in
- Workspaces with member roles, invitations, and shareable join links
- Collaborative documents with comments and live presence
- Workspace task boards with assignments, priorities, and due dates
- A versioned REST API and WebSocket connections for real-time updates

## Application structure

| Application | Directory | Description |
| --- | --- | --- |
| Frontend | [`frontend/`](./frontend/) | Next.js App Router application for the landing page, accounts, workspaces, documents, and task boards. |
| Backend | [`backend/`](./backend/) | Express and TypeScript API, authentication, workspace services, and collaboration connections. |

The frontend communicates with the backend over the REST API and uses its
WebSocket endpoints for collaborative documents and task boards. PostgreSQL
stores application data; Redis coordinates real-time collaboration across
connections.

## Technology

- **Frontend:** Next.js, React, TypeScript, Tailwind CSS, and Tiptap
- **Backend:** Node.js, Express, TypeScript, Prisma, and Zod
- **Data and collaboration:** PostgreSQL, Redis, WebSockets, and Yjs

## Run locally

### Prerequisites

- Node.js 22 LTS
- pnpm 10.34.2
- Docker Compose, or accessible PostgreSQL and Redis services

Install dependencies and configure both applications from the repository root:

```sh
pnpm -C backend install --frozen-lockfile
pnpm -C frontend install --frozen-lockfile

cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

Edit `backend/.env` with local database and service settings. The backend
validates required environment variables at startup; provider credentials in
the example file are placeholders and must be replaced to use Google sign-in
or email delivery. The frontend defaults to the local API URL
`http://localhost:5000/api/v1`.

Start the local PostgreSQL and Redis services:

```sh
docker compose -f backend/docker-compose.yaml up -d postgres redis
```

Generate the Prisma client and apply the database migrations:

```sh
pnpm -C backend exec prisma generate
pnpm -C backend exec prisma migrate dev
```

Start the backend and frontend in separate terminals:

```sh
pnpm -C backend dev
```

```sh
pnpm -C frontend dev
```

The frontend is available at `http://localhost:3000`; the API listens on
`http://localhost:5000`. API documentation is served at
`http://localhost:5000/api-docs`.

## Configuration and service guides

- [Frontend README](./frontend/README.md): frontend environment variables,
  routes, build, and deployment considerations.
- [Backend README](./backend/README.md): backend configuration, API groups,
  WebSocket paths, database migrations, and operational notes.

Keep backend secrets in the backend environment, never in frontend
`NEXT_PUBLIC_` variables. For cross-origin deployments, configure the
frontend's API URL to a browser-reachable backend and allow the exact frontend
origin in the backend's `CORS_ORIGIN`. Use HTTPS for both origins and ensure
the production proxy forwards WebSocket upgrades.

## Checks

Run the relevant checks from the repository root:

```sh
pnpm -C backend typecheck
pnpm -C backend build
pnpm -C frontend exec tsc --noEmit
pnpm -C frontend lint
pnpm -C frontend build
```