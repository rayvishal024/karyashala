# Karyashala API

The Karyashala backend is a TypeScript service that provides authentication,
workspace and collaboration APIs. It serves a versioned REST API and
authenticated WebSocket connections for collaborative documents and live task
board updates.

## Technology

- Node.js 22 and TypeScript
- Express 5
- PostgreSQL with Prisma ORM and committed migrations
- Redis for collaboration Pub/Sub and presence coordination
- WebSockets and Yjs for document collaboration
- Zod for environment and request validation
- Pino and `pino-http` for structured logging
- Google OAuth and Resend for external identity and email services

## Backend architecture

```text
src/
├── app.ts                    # Express app assembly
├── server.ts                 # HTTP server, DB startup and graceful shutdown
├── bootstrap/                # Security, CORS, parsing, rate limits, routes, Swagger
├── config/                   # Validated environment and Prisma client
├── middleware/               # Request logging, not-found and error handling
├── modules/
│   ├── auth/                 # Registration, login, sessions and Google OAuth
│   ├── health/               # Basic process health endpoint
│   ├── doc-collab/           # Document/task WebSocket and Redis coordination
│   ├── workspace/            # Workspace CRUD and membership checks
│   ├── workspace-members/    # Workspace membership and roles
│   ├── workspace-invitations/ # Email invitations
│   ├── workspace-invite-link/ # Public join-link flows
│   ├── workspace-docs/       # Documents and threaded comments
│   └── workspace-tasks/      # Task board APIs
├── shared/                   # Errors, HTTP response helpers, logging and mail
└── docs/                     # OpenAPI annotations

prisma/
├── schema.prisma             # Relational model and enums
└── migrations/               # Versioned schema history
```

The server connects to PostgreSQL before listening. Express middleware handles
request IDs/logging, Helmet security headers, CORS, rate limiting, and request
parsing before routing. Controllers and services implement feature behavior;
Prisma provides database access. A shared error handler returns structured
errors with stable codes and request IDs.

### Data model

The schema covers users and refresh-token sessions, workspaces and role-based
memberships, invitations, documents and threaded comments, and workspace
tasks. Workspace roles are `OWNER`, `EDITOR`, and `VIEWER`; task status and
priority are represented by enums. Document content includes JSON/text fields
and persisted Yjs state.

## REST API

The default API prefix is `/api/v1`. Interactive API documentation is served
at `/api-docs`; the OpenAPI JSON is at `/api-docs.json`.

| Resource prefix | Capability |
| --- | --- |
| `/health` | Process status, current timestamp, and uptime |
| `/auth` | Registration, login, refresh, logout, current user, Google OAuth |
| `/workspaces` | Workspace CRUD, members and roles, invitations, join-link settings, documents, comments, and tasks |
| `/invites` | Public invitation lookup, acceptance, and decline |
| `/join` | Public join-link details and authenticated joining |

Routes that access workspace data authenticate the user and check workspace
membership; mutation permissions are role-checked. Browser authentication is
cookie-based (`access_token` and `refresh_token`). The API uses a success/data
response envelope and a structured error envelope.

### WebSocket endpoints

The HTTP server upgrades authenticated connections at:

| Endpoint | Purpose |
| --- | --- |
| `/ws/:workspaceId/docs/:docId` | Yjs document synchronization, presence, and collaboration events |
| `/ws/:workspaceId/tasks` | Workspace task-board events |

The browser sends the access-token cookie during the WebSocket handshake.
Origin and workspace access are checked during connection setup. Redis Pub/Sub
allows collaboration events and presence to be shared between backend
instances; PostgreSQL stores durable application and document state. Production
ingress must forward WebSocket upgrade headers to the API service.

## Configuration

Copy `backend/.env.example` to `backend/.env` for local work. Required values
are validated at startup; blank provider placeholders are not production
credentials.

| Variable | Required | Purpose |
| --- | --- | --- |
| `NODE_ENV` | No | `development`, `production`, or `test`; defaults to `development`. |
| `PORT` | No | HTTP port; defaults to `5000`. |
| `APP_NAME` | No | Name in startup logs; defaults to `Karyashala`. |
| `API_PREFIX` | No | REST prefix; defaults to `/api/v1`. |
| `CORS_ORIGIN` | Yes | Comma-separated exact browser origins allowed by CORS and WebSocket origin checks. |
| `DATABASE_URL` | Required to connect | PostgreSQL connection string used by Prisma and the app. |
| `DATABASE_URL_UNPOOLED` | No | Compatibility/configuration value currently passed by deployment; runtime database client uses `DATABASE_URL`. |
| `REDIS_URL` | Required for live collaboration | Redis connection string; required for document/task collaboration and cross-instance messaging. |
| `JWT_ACCESS_SECRET` | Yes | At least 32 characters; sign access tokens. |
| `JWT_REFRESH_SECRET` | Yes | At least 32 characters and different from the access secret. |
| `JWT_ACCESS_EXPIRES_IN` | No | Access-token lifetime; defaults to `15m`. |
| `JWT_REFRESH_EXPIRES_IN` | No | Refresh-token lifetime; defaults to `7d`. |
| `COOKIE_DOMAIN` | No | Cookie `Domain` attribute; leave unset when not needed. |
| `GOOGLE_CLIENT_ID` | Yes | OAuth client identifier. |
| `GOOGLE_CLIENT_SECRET` | Yes | OAuth client secret. |
| `GOOGLE_REDIRECT_URI` | Yes | Registered callback URL, normally `<API origin>/api/v1/auth/google/callback`. |
| `FRONTEND_URL` | Yes | Public frontend origin used by auth flows. |
| `RESEND_API_KEY` | Yes | Resend API key for email delivery. |
| `RESEND_FROM_EMAIL` | Yes | Verified sender identity. |
| `APP_URL` | Yes | Public application URL used when constructing links. |

For local development, the example values for database and Redis match
[`docker-compose.yaml`](./docker-compose.yaml). Replace JWT and provider
placeholders. Keep production credentials in a protected deployment secret
store, not in source control or frontend variables.

## Local development

Requirements: Node.js 22, pnpm 10.34.2, and Docker Compose.

From the repository root:

```bash
pnpm -C backend install --frozen-lockfile
cp backend/.env.example backend/.env
docker compose -f backend/docker-compose.yaml up -d postgres redis
pnpm -C backend exec prisma generate
pnpm -C backend exec prisma migrate dev
pnpm -C backend dev
```

The API listens on `http://localhost:5000`. The local Compose services bind
their ports to `127.0.0.1`; named volumes retain PostgreSQL and Redis data.
The backend needs valid environment values before it can start.

## Database migrations

The Prisma schema is [`prisma/schema.prisma`](./prisma/schema.prisma), and
applied migration history lives in [`prisma/migrations/`](./prisma/migrations/).

Create a development migration after a schema change:

```bash
pnpm -C backend exec prisma migrate dev --name describe_change
pnpm -C backend exec prisma generate
```

Apply committed migrations in a deployment:

```bash
pnpm -C backend exec prisma migrate deploy
```

The production backend image runs `prisma migrate deploy` before starting the
compiled API. Review migrations for compatibility and operational impact
before merging, especially when an older application instance may still be
serving traffic during rollout.

## Build and Docker

```bash
pnpm -C backend typecheck
pnpm -C backend build
pnpm -C backend start
```

`pnpm start` runs `dist/server.js`. The server handles `SIGINT` and `SIGTERM`
by shutting down collaboration, closing HTTP connections, and disconnecting
Prisma.

The [`Dockerfile`](./Dockerfile) builds with Node 22, generates Prisma Client,
compiles TypeScript, and copies the runtime dependencies and migrations into a
non-root production image. Build from the repository root:

```bash
docker build -t karyashala-backend:local backend
```

For VPS deployment, the root
[`docker-compose.yml`](../docker-compose.yml) runs the backend with
PostgreSQL and Redis. Its CI/CD workflow and required VPS setup are described
in the [repository README](../README.md).

## Operations and security

- `GET /api/v1/health` returns process status, timestamp, and uptime. It is a
  liveness endpoint and does not check PostgreSQL or Redis readiness.
- The production Compose file healthchecks PostgreSQL using `pg_isready` and
  Redis using `redis-cli ping`; the backend depends on both services reporting
  healthy before it starts. Frontend and backend do not currently have Docker
  healthchecks configured.
- Probe the API liveness endpoint with:

  ```bash
  curl --fail --show-error https://api.example.com/api/v1/health
  ```

  For dependency readiness on the VPS, inspect `docker compose ps` and run:

  ```bash
  docker compose exec -T postgres sh -c \
    'pg_isready -U "$POSTGRES_USER" -d "$POSTGRES_DB"'
  ```
- The global HTTP rate limit is 200 requests per 15 minutes; auth endpoints
  have an additional limit of 10 failed attempts per 15 minutes.
- Helmet, CORS allowlisting, request IDs, and structured Pino logs are enabled.
- Restrict database and Redis network access; the production Compose setup
  keeps both services off published host ports.
- Terminate TLS at the public ingress and forward WebSocket upgrades.
- Test CORS, secure cookies, OAuth redirect URLs, and email links against the
  real production hostnames.
- The root [README](../README.md) documents a daily PostgreSQL `pg_dump`
  backup example managed by cron, local retention, and restore-validation
  guidance. Treat those steps as VPS operations to configure and verify, not
  as automation included in the backend container.
