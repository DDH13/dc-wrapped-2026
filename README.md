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
| `VITE_API_DOMAIN` | The tracker's origin, without a trailing slash. `vercel.json` sets it for deployed builds. |
| `VITE_QUIZ_API_DOMAIN` | The 2025 API, which saves quiz results. Without it, results stay on the device. |
| `VITE_DEMO` | `1` turns on the sample data links below. Always on in `npm run dev` and Vercel previews, off in production. |

These are read at build time and are visible in the browser, so don't put secrets in them.

## Sample data

- `?demo=debater` or `?demo=judge` opens a sample story. Add `&slide=5` to start on a slide.
- `?screen=not-found`, `not-enough-rounds`, `error` or `email` opens that screen.

## Deploying

The browser calls the tracker directly, so the tracker's `CORS_ORIGINS` must list this site's
origin. If it doesn't, every lookup ends on the "Something went wrong" screen. Preview deployments
have their own origins, so use the sample data there.

The tracker limits lookups per IP address (500 in 10 minutes by default).
