# Deploy And Operations

This document captures current Zest deployment assumptions and the target
operational shape. The workspace is scaffold-level today, so some sections are
explicitly future-facing.

## Projects

| Project | Nx name | Runtime | Current command |
| --- | --- | --- | --- |
| Web | `@zest/web` | Solid/Vite | `bun run dev` |
| Mobile | `@zest/mobile` | Expo | `bun run mobile:dev` |
| Backend | `@zest/convex` | Convex | `bun run convex:dev` |

## Current Local Flow

Install:

```bash
bun install
```

Run web:

```bash
bun run dev
```

Run mobile:

```bash
bun run mobile:dev
```

Run Convex:

```bash
bun run convex:dev
```

Verify:

```bash
bun run typecheck
bun run lint
bun run test
```

## Convex

Current provisioned state is listed in `docs/external-services.md`.

Local Convex env lives in:

```text
packages/convex/.env
```

Important values:

```text
CONVEX_DEPLOYMENT=
CONVEX_DEPLOY_KEY=
CONVEX_URL=
CONVEX_SITE_URL=
SENTRY_DSN=
POSTHOG_KEY=
POSTHOG_HOST=
```

Deploy target:

```bash
NAPI_RS_FORCE_WASI=1 NX_DAEMON=false bunx nx run @zest/convex:deploy
```

Run codegen when schema or functions change:

```bash
NAPI_RS_FORCE_WASI=1 NX_DAEMON=false bunx nx run @zest/convex:codegen
```

Commit generated API changes.

## Web

Current web app is Vite, deployed to Cloudflare as a static-assets Worker
named `zest` (config in `apps/zest-web/wrangler.jsonc`, SPA fallback enabled).
Live at `https://zest.saadosman450.workers.dev` on account `SOS-WORKSPACE`.

Deploy (after build):

```bash
cd apps/zest-web && wrangler deploy
```

Production build bakes in `VITE_CONVEX_URL` for the prod Convex deployment
(`https://affable-pig-723.convex.cloud`). Provide it (and any PostHog key) as
build-time env so the published bundle targets prod, e.g.:

```bash
VITE_CONVEX_URL=https://affable-pig-723.convex.cloud bun run build
```

Required public env:

```text
VITE_CONVEX_URL=
VITE_CONVEX_SITE_URL=
VITE_SENTRY_DSN=
VITE_SENTRY_ENV=
VITE_SENTRY_RELEASE=
VITE_POSTHOG_KEY=
VITE_POSTHOG_HOST=
```

Build:

```bash
NAPI_RS_FORCE_WASI=1 NX_DAEMON=false bunx nx run @zest/web:build
```

Target output:

```text
apps/zest-web/dist
```

## Mobile

Mobile is Expo.

Required public env:

```text
EXPO_PUBLIC_CONVEX_URL=
EXPO_PUBLIC_CONVEX_SITE_URL=
EXPO_PUBLIC_SENTRY_DSN=
EXPO_PUBLIC_SENTRY_ENV=
EXPO_PUBLIC_SENTRY_RELEASE=
EXPO_PUBLIC_POSTHOG_KEY=
EXPO_PUBLIC_POSTHOG_HOST=
EAS_PROJECT_ID=
```

Build target:

```bash
NAPI_RS_FORCE_WASI=1 NX_DAEMON=false bunx nx run @zest/mobile:build
```

This wraps `eas build` and is not cached.

Source-map upload needs `SENTRY_AUTH_TOKEN` in the build environment. Do not
commit it.

## PostHog

PostHog is wired but not provisioned. Until a project key exists:

- web analytics helpers no-op
- mobile provider does not mount
- Convex server capture no-ops

Do not treat missing PostHog as a local startup failure.

## Sentry

Sentry is provisioned for:

- web
- mobile
- Convex/backend

See `docs/sentry.md` for runtime and privacy policy.

## Future Postgres

Postgres is not deployed for this workspace today.

If introduced, required ops docs must be added before app code depends on it:

- provider and environment
- `DATABASE_URL` secret ownership
- migration command
- rollback procedure
- backup/restore procedure
- which runtime is allowed to import `@zest/db`

## CI Target Graph

The minimum CI graph should be:

```text
install
  -> typecheck
  -> lint
  -> test
  -> build web
  -> build mobile or EAS preview build when requested
  -> deploy Convex when backend changed and environment is approved
```

Do not deploy Convex before typecheck and lint pass.

## Failure Modes

Common failures:

- Nx hangs under Node 25: use the root scripts or the documented Nx prefix.
- Missing env: SDKs should no-op, not crash.
- Convex generated API stale: run the Convex codegen target.
- Sentry mobile source maps missing: check build-time `SENTRY_AUTH_TOKEN`.
- PostHog events absent: check that project keys are provisioned.
- Postgres credentials leaking client-side: this should be impossible because
  Postgres must stay server-only.

Last reviewed: 2026-06-06.
