# Karyashala Web

The Karyashala frontend is a Next.js App Router application for the public
product site and authenticated collaborative workspace. It provides account
flows, workspace navigation, member and invitation management, collaborative
documents, and a real-time task board.

## Technology

- Next.js 16 App Router and React 19
- TypeScript
- Tailwind CSS 4
- Tiptap and Yjs for collaborative rich-text editing
- Native browser `fetch` and WebSocket APIs for backend communication

The frontend is packaged as a standalone Next.js server using the multi-stage
[`Dockerfile`](./Dockerfile). The production image runs as a non-root user on
port `3000`.

## Application architecture

```text
src/
├── app/                 # App Router pages, layouts, metadata and route states
├── features/
│   ├── auth/            # Session context, account screens and auth API calls
│   ├── landing/         # Public product site
│   ├── legal/           # Shared legal-page layout
│   ├── workspace/       # Workspace selection, shell and settings
│   ├── workspace-docs/  # Documents, comments, editor and Yjs room
│   ├── workspace-invites/ # Members, invitations and join links
│   ├── workspace-overview/ # Workspace overview
│   └── workspace-tasks/ # Task board, task API and live board room
├── lib/                 # Shared API client
├── shared/              # Reusable UI and theme components
└── proxy.ts             # Auth-page redirect convenience
```

Feature-specific APIs, types, hooks, and components are kept together under
`features/`. The shared API client sends credentialed requests, handles the
standard API response envelope, and attempts a session refresh after an
eligible `401`. Authenticated workspace access and permissions are enforced by
the backend; the frontend route proxy is not an authorization boundary.

### Routes

| Route | Purpose |
| --- | --- |
| `/` | Public landing page |
| `/login`, `/register` | Account access |
| `/dashboard` | Workspace selection and creation |
| `/w/[slug]` | Workspace overview |
| `/w/[slug]/docs` | Workspace document list |
| `/w/[slug]/docs/[docId]` | Collaborative document editor |
| `/w/[slug]/tasks` | Workspace Kanban board |
| `/w/[slug]/members` | Workspace members and invitations |
| `/w/[slug]/settings` | Workspace settings |
| `/invite/[token]` | Invitation details and acceptance flow |
| `/join/[code]` | Workspace join-link flow |
| `/privacy`, `/terms` | Legal pages |

The app also provides loading, route error, global error, and not-found
experiences, plus a web manifest, robots rules, sitemap, and brand assets.
Metadata and absolute social/sitemap URLs use `NEXT_PUBLIC_SITE_URL` when
provided (or `VERCEL_URL` on Vercel).

## Requirements and local development

- Node.js 22 recommended (the Docker image uses Node 22)
- pnpm 10.34.2
- A running backend for account, workspace, document, and task functionality

From the repository root:

```bash
pnpm -C frontend install --frozen-lockfile
cp frontend/.env.example frontend/.env.local
pnpm -C frontend dev
```

The local app is available at `http://localhost:3000`. Start the backend and
its PostgreSQL and Redis dependencies separately; see
[`../backend/README.md`](../backend/README.md).

## Configuration

Set values in `frontend/.env.local` locally. In production, set public values
before building the image because Next.js embeds them into the frontend bundle.

| Variable | Required | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Yes for a connected app | Absolute browser-reachable backend API URL including `/api/v1`; local default is `http://localhost:5000/api/v1`. |
| `NEXT_PUBLIC_SITE_URL` | Recommended for a custom production domain | Canonical frontend origin used for metadata, social-image, and sitemap URLs. Leave empty locally. |
| `VERCEL_URL` | No | Vercel-provided deployment hostname used as a fallback site origin when `NEXT_PUBLIC_SITE_URL` is absent. |

All `NEXT_PUBLIC_` values are public. Do not put credentials, signing keys,
database URLs, or private API secrets in frontend variables or assets.

The app makes credentialed browser requests to the configured API. Configure
the backend `CORS_ORIGIN` with the exact frontend origin and ensure deployed
authentication cookies and OAuth callback URLs match the chosen hostnames.
For cross-origin production deployments, use HTTPS for both origins and
configure the backend cookie attributes appropriately.

The document and task-board WebSocket URLs are derived from
`NEXT_PUBLIC_API_URL` (`https` becomes `wss`, and `http` becomes `ws`). The API
host must be reachable by users' browsers. Configure the reverse proxy to
forward WebSocket upgrades as well as ordinary HTTP requests.

## Run, lint, and build

```bash
pnpm -C frontend dev
pnpm -C frontend exec tsc --noEmit
pnpm -C frontend lint
pnpm -C frontend build
pnpm -C frontend start
```

The production server listens on port `3000` by default. The project enables
Next.js standalone output; run `start` against the matching build artifact.

### CI and release workflow

The GitHub Actions quality gate runs frontend TypeScript typechecking and
ESLint for pull requests targeting `main` and pushes to `main`. A push to
`main` that passes the gate also builds and publishes the frontend Docker
image; the deployment job then updates the VPS. Pull requests do not publish
images or deploy. The Docker image build runs the production Next.js build.

### Build the Docker image

`NEXT_PUBLIC_API_URL` is a Docker build argument and must contain the URL users'
browsers can reach:

```bash
docker build \
  --build-arg NEXT_PUBLIC_API_URL=https://api.example.com/api/v1 \
  -t karyashala-frontend:local \
  frontend
```

For production, absolute metadata URLs need `NEXT_PUBLIC_SITE_URL` available
at build time. The current Dockerfile does not declare this build argument and
the current GitHub Actions workflow only passes `NEXT_PUBLIC_API_URL`; wire
`NEXT_PUBLIC_SITE_URL` through both before relying on it in a Docker image.

Run the app with:

```bash
docker run --rm -p 3000:3000 karyashala-frontend:local
```

The production Compose setup and CI/CD deployment are documented in the
[repository README](../README.md).

## Production checklist

- Build with the correct browser-visible HTTPS API URL; changing it requires
  rebuilding the frontend image.
- Set the canonical site origin before the build when sitemap and social
  metadata need absolute production URLs.
- Allow the exact frontend origin in backend CORS and test session cookies,
  refresh, logout, and Google OAuth against deployed domains.
- Verify the public ingress routes API requests and WebSocket upgrades to the
  backend.
- Keep secrets exclusively in backend/VPS secret configuration.
- Smoke-test `/`, `/login`, `/manifest.webmanifest`, `/robots.txt`, and
  `/sitemap.xml`, plus representative signed-in workspace flows.
- Treat the frontend proxy as UX only; never rely on it for access control.
