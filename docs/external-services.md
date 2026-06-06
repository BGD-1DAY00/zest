# External Services

The code is wired for Convex, Sentry, and PostHog, but the workspace can run
without live instances. Empty env vars disable SDK initialization.

## Current Provisioned State

- Convex project: `saad-osman:zest`
- Convex dev deployment: `polite-starfish-749`
  (`https://polite-starfish-749.convex.cloud` / `.site`)
- Convex prod deployment: `affable-pig-723` — functions deployed
  (`https://affable-pig-723.convex.cloud` / `.site`)
- Sentry web project: `zest-web`
- Sentry mobile project: `zest-mobile`
- Sentry Convex/backend project: `zest-convex`
- Cloudflare Worker (web, static assets): `zest` on account `SOS-WORKSPACE`
  (`e5babd66302b2709aa1e8f412cb0fcb0`), live at
  `https://zest.saadosman450.workers.dev`
- PostHog: provisioning in progress via the PostHog MCP OAuth connector.

## Convex

Create or reuse a Convex project, then fill:

- `packages/convex/.env`: `CONVEX_DEPLOYMENT`, `CONVEX_DEPLOY_KEY` if using CI
  deploys, `CONVEX_URL`, `CONVEX_SITE_URL`
- `apps/zest-web/.env`: `VITE_CONVEX_URL`, `VITE_CONVEX_SITE_URL`
- `apps/zest-mobile/.env`: `EXPO_PUBLIC_CONVEX_URL`,
  `EXPO_PUBLIC_CONVEX_SITE_URL`

After a deployment exists, run this from `packages/convex` to regenerate
`convex/_generated`:

```bash
bunx convex dev --env-file .env
```

Convex CLI may regenerate `packages/convex/.env.local`; it is ignored. Keep
`packages/convex/.env` as the mirrored local configuration used by nx targets.

## Sentry

Use separate Sentry projects for separate issue streams. Public DSNs are stored
in the ignored app env files:

- `apps/zest-web/.env`: `VITE_SENTRY_DSN`
- `apps/zest-mobile/.env`: `EXPO_PUBLIC_SENTRY_DSN`
- `packages/convex/.env`: `SENTRY_DSN`

For Expo source map uploads, `SENTRY_ORG=sos-workspace` and
`SENTRY_PROJECT=zest-mobile` are in `apps/zest-mobile/.env`. Set
`SENTRY_AUTH_TOKEN` in the EAS/build environment; it is intentionally not
written into this repo.

## PostHog

Create a PostHog project and fill:

- `apps/zest-web/.env`: `VITE_POSTHOG_KEY`, `VITE_POSTHOG_HOST`
- `apps/zest-mobile/.env`: `EXPO_PUBLIC_POSTHOG_KEY`,
  `EXPO_PUBLIC_POSTHOG_HOST`
- `packages/convex/.env`: `POSTHOG_KEY`, `POSTHOG_HOST`

The default host is `https://us.i.posthog.com`.
