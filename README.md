# Karyashala

Karyashala is a collaborative workspace for teams to plan work and create
together. Each workspace brings together role-based membership, shared
documents, threaded comments, and a live Kanban task board.

This repository contains the web application, API, database schema, local
service definitions, and the GitHub Actions workflow used to deploy Docker
images to a VPS.

## Product capabilities

- Email/password accounts and Google OAuth
- Multiple workspaces with owner, editor, and viewer roles
- Email invitations and configurable workspace join links
- Collaborative rich-text documents with live presence and comments
- Workspace task boards with status, priority, position, assignees, due dates,
  and document links
- Cookie-based browser sessions with refresh and logout flows
- Versioned REST API, OpenAPI documentation, and document/task WebSockets

## Architecture

```text
                         ┌─────────────────────────────┐
Browser ── HTTPS ──────▶ │ Next.js web application     │
  │                      │ frontend/                   │
  │                      └──────────────┬──────────────┘
  │                                     │ HTTPS REST + WebSocket
  │                                     ▼
  │                      ┌─────────────────────────────┐
  └─────────────────────▶│ Express API                 │
                         │ backend/                    │
                         └──────┬──────────────┬───────┘
                                │ Prisma       │ Redis Pub/Sub
                                ▼              ▼
                         PostgreSQL         Redis
```

The browser talks to the API directly for authenticated REST requests and
real-time connections. The backend runs HTTP and WebSocket handling on the
same Node.js server. PostgreSQL is the source of truth for users, sessions,
workspaces, members, invitations, documents, comments, and tasks. Redis
distributes collaboration events and presence between backend instances.
Google OAuth and Resend email delivery are external integrations.

| Component | Implementation |
| --- | --- |
| Web | Next.js App Router, React, TypeScript, Tailwind CSS |
| API | Node.js, Express 5, TypeScript, Zod |
| Persistence | PostgreSQL, Prisma ORM and checked-in migrations |
| Real-time | WebSockets, Yjs, Redis Pub/Sub |
| Runtime packaging | Multi-stage Docker images and Docker Compose |
| Deployment | GitHub Actions, GitHub Container Registry (GHCR), SSH to VPS |

## Repository map

| Path | Responsibility |
| --- | --- |
| [`frontend/`](./frontend/) | Public site, authentication, workspace UI, documents, and task boards |
| [`backend/`](./backend/) | REST API, authentication, business rules, WebSockets, and Prisma schema |
| [`docker-compose.yml`](./docker-compose.yml) | Production/VPS Compose stack for frontend, backend, PostgreSQL, and Redis |
| [`backend/docker-compose.yaml`](./backend/docker-compose.yaml) | Local PostgreSQL and Redis dependencies |
| [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml) | Build, publish, and deploy workflow triggered by pushes to `main` |

## Run locally

### Prerequisites

- Node.js 22 (the Docker images use Node 22)
- pnpm 10.34.2
- Docker Engine with the Compose plugin
- Google OAuth and Resend credentials for those integrations

### Configure and start dependencies

```bash
pnpm -C backend install --frozen-lockfile
pnpm -C frontend install --frozen-lockfile

cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

Set valid local values for the backend secrets and integrations in
`backend/.env`. The backend validates required configuration at startup.
Provider values in the example are placeholders. The frontend defaults to
`http://localhost:5000/api/v1`; update `frontend/.env.local` if your API runs
elsewhere.

Start the local PostgreSQL and Redis containers:

```bash
docker compose -f backend/docker-compose.yaml up -d postgres redis
```

Generate Prisma Client, apply local migrations, then start each app in its own
terminal:

```bash
pnpm -C backend exec prisma generate
pnpm -C backend exec prisma migrate dev
pnpm -C backend dev
```

```bash
pnpm -C frontend dev
```

The frontend is served at `http://localhost:3000`; the backend listens at
`http://localhost:5000`. OpenAPI documentation is available at
`http://localhost:5000/api-docs`, and its JSON document at
`http://localhost:5000/api-docs.json`.

## Deploy to a VPS

### CI and deployment model

The workflow in [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml)
runs on pull requests targeting `main` and on pushes to `main`. Both event
types run the quality gate: backend Prisma Client generation and TypeScript
typecheck, plus frontend TypeScript typecheck and ESLint. The workflow does
not currently run unit or integration tests.

Only a push to `main` proceeds to build and publish the frontend and backend
images. Each image is tagged `latest` and with the commit SHA. After both
images publish, the workflow connects to the VPS over SSH. The VPS checks out
the repository at `/home/deploy/karyashala`, pulls the application images,
starts the Compose stack, and prunes unused images. The Compose deployment
currently references the `latest` tag.

The root Compose file binds the application to loopback on the VPS:

| Service | Container port | VPS binding |
| --- | ---: | --- |
| Frontend | 3000 | `127.0.0.1:3001` |
| Backend | 5000 | `127.0.0.1:5001` |
| PostgreSQL | 5432 | Internal Compose network only |
| Redis | 6379 | Internal Compose network only |

Configure a host-level reverse proxy or ingress to terminate TLS and route the
public web and API hostnames to ports `3001` and `5001`. The API ingress must
forward WebSocket upgrades. Keep PostgreSQL and Redis private; the Compose
network is their intended network boundary.

### GitHub Actions configuration

Configure these Actions secrets before enabling deployment:

| Secret | Used for |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Browser-visible API URL embedded in the frontend image at build time, including `/api/v1` |
| `VPS_HOST` | VPS hostname or IP address |
| `VPS_USER` | SSH deployment user |
| `VPS_SSH_KEY` | Private SSH key for that deployment user |

The workflow uses the built-in `GITHUB_TOKEN` to publish and pull GHCR images.
Ensure the repository's Actions token has package access and the VPS can
authenticate to GHCR as configured by the workflow.

### VPS Compose environment

Create a protected `.env` file beside the root `docker-compose.yml` on the VPS.
It must provide all Compose substitutions, including:

- `IMAGE_PREFIX` — lower-case GHCR prefix, e.g.
  `ghcr.io/<owner>/<repository>` (without `-backend` or `-frontend`)
- `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `REDIS_PASSWORD`
- `CORS_ORIGIN`, `FRONTEND_URL`, and `APP_URL`
- `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`,
  `JWT_ACCESS_EXPIRES_IN`, `JWT_REFRESH_EXPIRES_IN`, `COOKIE_DOMAIN`
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REDIRECT_URI`
- `RESEND_API_KEY`, `RESEND_FROM_EMAIL`

Use long, unique secrets and limit read access to this file. Set
`GOOGLE_REDIRECT_URI` to the public API origin plus
`/api/v1/auth/google/callback`. Configure `CORS_ORIGIN` as the exact
browser-facing frontend origin. Coordinate OAuth callbacks, cookie settings,
and public URLs with the backend environment described in the
[backend guide](./backend/README.md).

Database migrations run with `prisma migrate deploy` when the backend
container starts. Keep migrations backward-compatible with the currently
running application when deploying schema changes.

The frontend's `NEXT_PUBLIC_API_URL` is a public build-time value, not a
runtime secret. If `NEXT_PUBLIC_SITE_URL` is needed for canonical metadata,
social images, or sitemap URLs, add build-argument support to the frontend
Dockerfile and pass it through the workflow, then rebuild the frontend image.
The current Dockerfile and workflow only wire `NEXT_PUBLIC_API_URL`.

## Quality checks

Run the frontend and backend checks from the repository root:

```bash
pnpm -C backend typecheck
pnpm -C backend build
pnpm -C frontend exec tsc --noEmit
pnpm -C frontend lint
pnpm -C frontend build
```

See the [frontend README](./frontend/README.md) and
[backend README](./backend/README.md) for component-specific architecture,
configuration, development, and operations details.

## Health checks and operations

The Compose stack healthchecks PostgreSQL with `pg_isready` and Redis with
`redis-cli ping`; the backend waits for both dependencies to become healthy
before starting. The frontend and backend services do not currently define
Docker healthchecks in the root Compose file.

The API endpoint `GET /api/v1/health` returns process status, timestamp, and
uptime. It is an application liveness check, not a dependency-readiness check.
From a machine that can reach the API, verify the route with:

```bash
curl --fail --show-error https://api.example.com/api/v1/health
```

On the VPS, inspect Compose dependency status and probe PostgreSQL directly:

```bash
cd /home/deploy/karyashala
docker compose ps
docker compose exec -T postgres sh -c \
  'pg_isready -U "$POSTGRES_USER" -d "$POSTGRES_DB"'
```

The Compose status should report PostgreSQL and Redis as healthy. The API
health endpoint can still return `ok` while a dependency is unavailable, so
use the dependency health status when diagnosing readiness.

## PostgreSQL backups with `pg_dump` and cron

The production PostgreSQL data volume is persistent, but a Docker volume is
not a backup. The following is an example daily custom-format backup for the
VPS. It saves dumps outside the container, keeps 14 days locally, and removes
partial output if a dump fails. Adjust the schedule, retention, paths, and
off-site copy policy to meet the deployment's recovery requirements.

Create `/usr/local/sbin/karyashala-postgres-backup` on the VPS:

```sh
#!/bin/sh
set -eu
umask 077

PROJECT_DIR="/home/deploy/karyashala"
BACKUP_DIR="/var/backups/karyashala/postgres"
TIMESTAMP="$(date -u +%Y%m%dT%H%M%SZ)"
BACKUP_FILE="${BACKUP_DIR}/karyashala-${TIMESTAMP}.dump"
TEMP_FILE="${BACKUP_FILE}.partial"

mkdir -p "$BACKUP_DIR"
cd "$PROJECT_DIR"
trap 'rm -f "$TEMP_FILE"' EXIT HUP INT TERM

docker compose exec -T postgres sh -c \
  'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Fc' > "$TEMP_FILE"
test -s "$TEMP_FILE"
mv "$TEMP_FILE" "$BACKUP_FILE"
trap - EXIT HUP INT TERM

find "$BACKUP_DIR" -type f -name 'karyashala-*.dump' -mtime +14 -delete
```

Make it executable and add it to the crontab for the deployment user (the
example runs daily at 02:30 in the VPS's local timezone):

```bash
sudo chmod 0750 /usr/local/sbin/karyashala-postgres-backup
sudo chown deploy:deploy /usr/local/sbin/karyashala-postgres-backup
sudo install -d -o deploy -g deploy -m 0750 /var/backups/karyashala/postgres
sudo install -o deploy -g deploy -m 0640 /dev/null /var/log/karyashala-postgres-backup.log
sudo crontab -u deploy -e
```

Add this cron entry:

```cron
30 2 * * * /usr/local/sbin/karyashala-postgres-backup >> /var/log/karyashala-postgres-backup.log 2>&1
```

Ensure the `deploy` user can execute Docker commands and write to the backup
directory and log. Protect backups as sensitive data, monitor failed cron
runs, and copy backups to independent off-site storage; local retention does
not protect against VPS or disk loss. Configure log rotation for the cron log.
Periodically test restoration in an isolated database environment. A
custom-format dump can be restored with `pg_restore`.

## Security notes

- Never put backend secrets in the frontend environment or a `NEXT_PUBLIC_`
  variable.
- Serve production traffic over HTTPS and configure credentialed CORS for the
  exact frontend origin.
- Set cookie-domain and secure-cookie behavior for the actual frontend/API
  hostnames; test login, refresh, logout, and Google OAuth on deployed origins.
- Confirm reverse-proxy WebSocket forwarding for both document and task-board
  connections.
