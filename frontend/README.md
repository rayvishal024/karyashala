# Karyashala frontend

The Karyashala frontend is a Next.js App Router application. It contains the
public landing page, authentication screens, workspace dashboard, documents,
and task boards.

## Local development

Use Node.js 20.9 or later and pnpm. From the repository root:

```bash
cp frontend/.env.example frontend/.env.local
pnpm install
pnpm -C frontend dev
```

The frontend expects the backend API to be running at the URL configured by
`NEXT_PUBLIC_API_URL`. The default is `http://localhost:5000/api/v1`.

## Environment

| Variable | Required | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Yes | Public URL of the Karyashala API, including its `/api/v1` prefix. |
| `NEXT_PUBLIC_SITE_URL` | For social metadata | Public origin of the deployed frontend, such as `https://karyashala.example.com`. Set this to the real deployment origin. Vercel deployments can use `VERCEL_URL` when this is unset. |

`NEXT_PUBLIC_SITE_URL` is used as the metadata base for absolute Open Graph and
Twitter image URLs. If no public origin is configured, those image URLs are
omitted rather than generated with a localhost URL.

## Checks and production build

```bash
pnpm -C frontend exec tsc --noEmit
pnpm -C frontend lint
pnpm -C frontend build
pnpm -C frontend start
```

`pnpm -C frontend lint` checks the whole frontend. Fix reported lint issues
before deploying.

The App Router includes root loading, not-found, route error, and global error
boundaries. Public PWA and crawler metadata are served from the App Router
manifest, robots, and sitemap routes. The sitemap and robots sitemap reference
use `NEXT_PUBLIC_SITE_URL` or Vercel's deployment URL.
