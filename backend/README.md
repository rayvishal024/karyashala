# Karyashala Backend

The Karyashala backend is a TypeScript service for authentication and collaborative workspace features. It exposes a versioned REST API and WebSocket connections for real-time document and task-board collaboration.

## Stack

- Node.js, TypeScript, and Express 5
- PostgreSQL with Prisma ORM
- Redis for collaboration messaging and presence
- WebSockets with Yjs for collaborative documents
- Zod for request and environment validation
- Pino for structured request and application logs

## Requirements

- Node.js 22 LTS
- pnpm 10.34.2 (the version declared in `package.json`)
- Docker Compose, or accessible PostgreSQL 17 and Redis 7 services

## Local development

From the `backend` directory:

```sh
pnpm install --frozen-lockfile
cp .env.example .env
docker compose up -d postgres redis
```

Set the values in `.env` as described below. The API requires a reachable PostgreSQL database at startup. Redis is required for document and task-board WebSocket connections.

Generate the Prisma client, apply the development migrations, and start the server:

```sh
pnpm exec prisma generate
pnpm exec prisma migrate dev
pnpm dev
```

The API listens on `http://localhost:5000` by default. Local Compose ports are bound to `127.0.0.1`; the database and Redis data are stored in named volumes.

## Environment variables

The server validates its environment on startup and exits when required values are missing or invalid. Copy `.env.example` and replace the provider credentials and secrets before using integrations.

| Variable | Required | Description |
| --- | --- | --- |
| `NODE_ENV` | No | `development`, `production`, or `test`; defaults to `development`. |
| `PORT` | No | HTTP port from 1 to 65535; defaults to `5000`. |
| `APP_NAME` | No | Application name used in startup logs; defaults to `Karyashala`. |
| `API_PREFIX` | No | REST API prefix; defaults to `/api/v1`. Must start with `/`. |
| `CORS_ORIGIN` | Yes | Comma-separated list of allowed browser origins, such as `http://localhost:3000`. |
| `DATABASE_URL` | Yes | PostgreSQL connection string used by Prisma and the server. |
| `REDIS_URL` | For collaboration | Redis connection string, such as `redis://localhost:6379`. Required for document and task-board WebSocket connections. |
| `JWT_ACCESS_SECRET` | Yes | Access-token signing secret; at least 32 characters. |
| `JWT_REFRESH_SECRET` | Yes | Refresh-token signing secret; at least 32 characters and separate from the access secret. |
| `JWT_ACCESS_EXPIRES_IN` | No | Access-token lifetime; defaults to `15m`. |
| `JWT_REFRESH_EXPIRES_IN` | No | Refresh-token lifetime; defaults to `7d`. |
| `COOKIE_DOMAIN` | No | Domain attribute for authentication cookies. Leave unset for local development. |
| `GOOGLE_CLIENT_ID` | Yes | Google OAuth client ID. |
| `GOOGLE_CLIENT_SECRET` | Yes | Google OAuth client secret. |
| `GOOGLE_REDIRECT_URI` | Yes | OAuth callback URL registered with Google. The local default is `http://localhost:5000/api/v1/auth/google/callback`. |
| `FRONTEND_URL` | Yes | Frontend origin used by authentication flows. |
| `RESEND_API_KEY` | Yes | Resend API key for email delivery. |
| `RESEND_FROM_EMAIL` | Yes | Verified sender address for outgoing email. |
| `APP_URL` | Yes | Public application URL used when constructing links. |

The example OAuth and Resend values are placeholders. Replace them with valid provider configuration to use those integrations. Keep production secrets in the deployment platform's secret manager; do not commit real credentials.

## API

The REST API is mounted at `API_PREFIX` (default `/api/v1`). Interactive API documentation is available at `/api-docs`, with the OpenAPI JSON at `/api-docs.json`.

| Prefix | Capability |
| --- | --- |
| `/health` | Basic service health response. |
| `/auth` | Registration, login, refresh, logout, current-user, and Google OAuth flows. |
| `/workspaces` | Workspace management, members and roles, invitations, invite-link settings, documents and comments, and tasks. |
| `/invites` | Public invitation lookup, acceptance, and decline flows. |
| `/join` | Public invite-link details and authenticated workspace joining. |

Most workspace operations require authentication and enforce membership or workspace-role permissions. The API uses `access_token` and `refresh_token` cookies for browser sessions. Error responses include a stable error code and request ID.

### Real-time connections

The HTTP server also accepts authenticated WebSocket connections:

- `ws://localhost:5000/ws/:workspaceId/docs/:docId` for collaborative documents
- `ws://localhost:5000/ws/:workspaceId/tasks` for task-board updates

Connections accept an access token in the `access_token` cookie or an `Authorization: Bearer <token>` header. Redis must be configured and reachable for collaboration connections.

## Database changes

The Prisma schema is in `prisma/schema.prisma`; checked-in migrations are in `prisma/migrations`.

For local development, create a migration after changing the schema:

```sh
pnpm exec prisma migrate dev --name describe_change
```

For deployment, apply committed migrations without creating new ones:

```sh
pnpm exec prisma migrate deploy
```

Regenerate the client after schema changes:

```sh
pnpm exec prisma generate
```

## Build and run

```sh
pnpm typecheck
pnpm build
pnpm start
```

`pnpm start` runs the compiled server from `dist/server.js`. On `SIGINT` or `SIGTERM`, the server closes the collaboration service, stops accepting HTTP connections, and disconnects Prisma.

## Operations

- `GET [API_PREFIX]/health` (default `/api/v1/health`) returns a basic health response with status, timestamp, and process uptime. It does not check PostgreSQL or Redis readiness.
- HTTP requests receive generated request IDs and structured Pino logs. Server errors are logged with the associated request ID.
- Helmet security headers, CORS allowlisting, and global rate limiting are enabled. Authentication endpoints have an additional rate limit.
- Configure the production `CORS_ORIGIN`, OAuth callback, cookie domain, database and Redis connectivity, and secrets for the deployed environment. Use TLS at the public ingress and restrict access to database and Redis services.