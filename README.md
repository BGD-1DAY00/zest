# Zest

Nx workspace for the Zest web and mobile apps.

The structure uses bun workspaces, deployable apps in `apps/*`, shared
packages in `packages/*`, and one `project.json` per nx project.

## Projects

- `@zest/web`: SolidJS on Vite in `apps/zest-web`.
- `@zest/mobile`: Expo React Native in `apps/zest-mobile`.
- `@zest/convex`: the single Convex backend package shared by both apps.

## Commands

```bash
bun install
bun run dev
bun run mobile:dev
bun run convex:dev
bun run typecheck
```

The root nx scripts force Nx's WASI backend because Nx 20's native project
graph lock hangs on this machine under Node 25. Direct nx commands should use
the same prefix: `NAPI_RS_FORCE_WASI=1 NX_DAEMON=false bunx nx ...`.

## Integrations

Each app has a committed `.env.example` and an ignored `.env`.

- Convex is wired through `VITE_CONVEX_URL` on web and
  `EXPO_PUBLIC_CONVEX_URL` on mobile.
- Sentry is wired through `VITE_SENTRY_DSN`, `EXPO_PUBLIC_SENTRY_DSN`, and
  `SENTRY_DSN` for Convex-side Node actions.
- PostHog is wired through `VITE_POSTHOG_KEY`, `EXPO_PUBLIC_POSTHOG_KEY`, and
  `POSTHOG_KEY` for Convex-side Node actions.

No production instances are required for local startup. Missing integration
keys disable their SDKs at runtime instead of failing boot.

This workspace currently has a Convex dev deployment and Sentry projects wired
in ignored `.env` files. PostHog is wired in code, but project creation is
pending a PostHog API key or connector.

## Native Variants

Mobile-specific file variants are documented in
[`docs/native-variants.md`](docs/native-variants.md). They are intentionally
out of scope for this first scaffold until shared cross-platform packages need
platform-specific implementations.

## Docs

- [`docs/patterns.md`](docs/patterns.md): workspace architecture contract.
- [`docs/backend-policy.md`](docs/backend-policy.md): Convex/backend review rules.
- [`docs/sentry.md`](docs/sentry.md): error reporting and release policy.
- [`docs/posthog.md`](docs/posthog.md): product analytics policy and event catalog.
- [`docs/testing.md`](docs/testing.md): automated and manual test strategy.
- [`docs/test-backlog.md`](docs/test-backlog.md): first prioritized test backlog.
- [`docs/deploy.md`](docs/deploy.md): local, deploy, and operations notes.
- [`docs/external-services.md`](docs/external-services.md): provisioned services and envs.
- [`docs/native-variants.md`](docs/native-variants.md): `.native.ts[x]` convention.
