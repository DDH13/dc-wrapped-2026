# DC Wrapped 2026

A season recap for debaters and judges. People enter the email they registered with, and the site
builds their slides from [debate-tracker-v2](https://github.com/DDH13/debate-tracker-v2).

## Run it

```bash
npm install
npm run dev
```

To look people up, point the site at an API in `.env.local`:

```
VITE_API_DOMAIN=http://localhost:8000
```

A local tracker (`make dev` in debate-tracker-v2) accepts requests from any origin.

## Environment

| Variable | What it does |
|---|---|
| `VITE_API_DOMAIN` | The tracker's origin, without a trailing slash. Set it when building for production. Quiz results are saved there by email, for debaters and judges; without it they stay on the device. |
| `VITE_DEMO` | `1` turns on the `?screen=` previews below. Always on in `npm run dev` and preview deployments, off in production. |

These are read at build time and are visible in the browser, so don't put secrets in them.

## Sample data

Two made-up people, Buwaneka (debater) and Dinendra (judge), live in `src/samples`. They show how a
Wrapped works to anyone without an email on file, and never reach the tracker.

- `?demo=debater` or `?demo=judge` opens one, on the live site too. Add `&slide=5` to start on a slide.
- `?screen=not-found`, `not-enough-rounds`, `error` or `email` opens that screen.

## Music

The debater and judge stories loop the same track, `src/assets/music/story.m4a`. To change it, replace
that file and update `CREDITS.md` there. The site is public, so only use music whose
licence allows it. `npm test` checks the player.

## Deploying

The site runs at https://dc-wrapped.debaterscouncil.lk as a static Cloudflare Worker named
`dc-wrapped`, in the account that owns `debaterscouncil.lk`. `wrangler.jsonc` holds its settings.

To deploy merges to `main` automatically, connect this repo in the Worker's build settings, with
`npx wrangler deploy` as the deploy command and this build command:

```bash
VITE_API_DOMAIN=https://debate-tracker-v2.vercel.app npm run build
```

Until it's connected, run that build and upload the contents of `dist` with **New deployment** on the
Worker's page. `public/_headers` sets browser caching.

The Worker needs both the custom domain and the route `dc-wrapped.debaterscouncil.lk/*`. Without the
route, the main website's `*.debaterscouncil.lk/*` route takes over the subdomain.

`vercel.json` configures the older Vercel deployment.

The browser calls the tracker directly, so the tracker's `CORS_ORIGINS` must list this site's
origin. If it doesn't, every lookup ends on the "Something went wrong" screen. Preview deployments
have their own origins, so use the sample data there.

The tracker limits lookups per IP address (500 in 10 minutes by default).
