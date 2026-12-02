# Karyashala frontend

The Karyashala frontend is a Next.js App Router application for collaborative
workspaces. It includes the public landing page, account access, workspace
management, multiplayer documents, and real-time task boards.

## Requirements

- Node.js 20.9 or later
- pnpm 10.34.2 (the version declared by `package.json`)
- A running Karyashala backend and its required services for authenticated,
  workspace, and collaboration features

The app uses Next.js 16.4.6 and React 19.3.0.

## Local development

Run commands from the repository root unless noted otherwise:

```bash
pnpm -C frontend install
cp frontend/.env.example frontend/.env.local
pnpm -C frontend dev
```

The development server is available at `http://localhost:3000`. Start and
configure the backend separately; the frontend's default API URL is
`http://localhost:5000/api/v1`.

## Configuration

Set frontend variables in `frontend/.env.local` for local development and in
the frontend deployment's environment configuration for production.

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Yes for a working app | Absolute base URL of the backend API, including its `/api/v1` prefix. Example: `https://api.example.com/api/v1`. Defaults to `http://localhost:5000/api/v1` in the frontend code. |
| `NEXT_PUBLIC_SITE_URL` | Recommended in production | Public origin of this frontend, such as `https://app.example.com`. Used to build absolute social-image and sitemap URLs. Leave empty locally. If unset, a Vercel deployment can use `VERCEL_URL`; otherwise those absolute URLs are omitted. |

Both variables have the `NEXT_PUBLIC_` prefix and are public. Their values are
embedded in the client bundle at build time: configure the correct values
before running `pnpm -C frontend build`, and rebuild after changing them. Do
not put credentials, API secrets, signing keys, or other private values in
frontend environment variables.

The frontend makes credentialed browser requests to the configured API. In
production, configure the backend to allow the exact frontend origin in
`CORS_ORIGIN`, with credentials enabled. For cross-origin deployments, serve
both frontend and API over HTTPS and configure the backend's secure,
cross-site authentication cookies and OAuth callback URLs for the deployed
origins. Use a shared parent cookie domain only when the chosen frontend/API
hostnames require it and the backend is explicitly configured for that domain.

Multiplayer document and task-board connections use WebSockets on the
`NEXT_PUBLIC_API_URL` host. Ensure the API hostname is reachable from browsers
and that any reverse proxy or load balancer forwards WebSocket upgrade
requests, in addition to normal API traffic.

Backend secrets and service configuration belong only in the backend
environment. See `backend/.env.example` for the backend's current variable
names and configure database, Redis, authentication, OAuth, mail, CORS, and
frontend callback settings there.

## Application routes

| Route | Purpose |
| --- | --- |
| `/` | Public product landing page |
| `/privacy` | Public Privacy Policy, including Google API data handling |
| `/terms` | Public Terms of Service |
| `/login`, `/register` | Account access |
| `/dashboard` | Workspace selection and creation |
| `/w/[slug]` | Workspace overview |
| `/w/[slug]/docs` | Workspace documents |
| `/w/[slug]/docs/[docId]` | Collaborative document |
| `/w/[slug]/tasks` | Workspace Kanban board |
| `/w/[slug]/members` | Workspace members |
| `/w/[slug]/settings` | Workspace settings |
| `/invite/[token]`, `/join/[code]` | Invitation and join flows |

The `proxy.ts` handler redirects requests with an access-token cookie away from
the login and registration pages. It is a navigation convenience, not an
authorization boundary; protected workspace access and permissions must
continue to be enforced by the application and backend.

Root loading, not-found, route error, and global error UI are provided through
the App Router file conventions. The app also serves its PWA manifest, robots
rules, sitemap, favicon, app icon, and social-sharing image from the configured
brand assets.

## Production build and start

Build and run the standalone Next.js server from the repository root:

```bash
pnpm -C frontend install --frozen-lockfile
pnpm -C frontend exec tsc --noEmit
pnpm -C frontend lint
pnpm -C frontend build
pnpm -C frontend start
```

The production server listens on port `3000` by default. Set `PORT` and
`HOSTNAME` in the runtime environment when the hosting platform requires a
different bind address or port. Run `start` with the same build artifact and
compatible runtime configuration produced for that deployment.

The build requires the frontend source and public assets. The frontend server
does not replace the backend: configure the backend independently and set
`NEXT_PUBLIC_API_URL` to its browser-reachable URL.

## Production checklist

- Set `NEXT_PUBLIC_API_URL` to the HTTPS API URL before building.
- Set `NEXT_PUBLIC_SITE_URL` to the canonical public frontend origin. This
  enables absolute sitemap and social image URLs without inventing a domain.
- Add the exact frontend origin to the backend's credentialed CORS allowlist.
- Verify API authentication cookies, OAuth callback origins, and email links
  are configured for production by the backend.
- Verify WebSocket upgrades can reach the API through the production network
  path.
- Build and start the frontend, then check `/`, `/login`, `/manifest.webmanifest`,
  `/robots.txt`, and `/sitemap.xml` on the deployed host.
- Test an unknown URL returns the branded 404 and confirm login redirects work
  for an authenticated session.
- Keep secrets out of frontend variables, source files, and public assets.

## Quality checks

```bash
pnpm -C frontend exec tsc --noEmit
pnpm -C frontend lint
pnpm -C frontend build
```

`pnpm -C frontend lint` runs ESLint across the frontend. Resolve lint errors
before treating the lint check as passing.
