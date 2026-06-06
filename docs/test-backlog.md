# Test Backlog

This is the first Zest test backlog, adapted to the current scaffold.

## P0: Backend And Integration Safety

- `events/track` writes an `appEvents` row with `name`, `source`,
  `distinctId`, `properties`, and `createdAt`.
- `events/track` rejects invalid `source` values through Convex validators.
- `health/check` returns `{ ok: true, service: "zest", now }`.
- `GET /health` returns JSON with the same safe fields and no secrets.
- `analytics/reportEvent` returns `{ ok: true }` when PostHog config is
  missing.
- `analytics/reportEvent` captures and rethrows unexpected PostHog failures.
- backend Sentry helper no-ops without `SENTRY_DSN`.

## P1: Web Scaffold

- App renders Convex, Sentry, and PostHog status cards.
- Status cards show waiting state when env vars are missing.
- Status cards show enabled state when env vars are present.
- `Track event` calls `capturePostHogEvent("zest_web_boot_event", ...)`.
- `Track event` captures a Sentry message.
- `Capture error` reports an error with feature tag `web-smoke`.
- Missing SDK config does not throw during boot.

## P1: Mobile Scaffold

- App renders Convex, Sentry, and PostHog status cards.
- `Providers` mounts Convex only when the Convex client exists.
- `Providers` mounts PostHog only when a key exists.
- Sentry wrapper returns the original component when no DSN exists.
- `Track event` captures the mobile smoke message.
- `Capture error` reports an error with feature tag `mobile-smoke`.
- Missing SDK config does not throw during boot.

## P2: Build And Guard Rails

- `scripts/lint-guards.sh` fails when a `*.tsbuildinfo` file is present.
- `scripts/lint-guards.sh` ignores `node_modules`, `.nx`, `dist`, and `build`.
- root `bun run typecheck` covers all three Nx projects.
- root `bun run test` keeps passing with empty package tests until suites are
  added.

## P2: Documentation Drift

- README links all contract docs.
- New analytics events require a row in `docs/posthog.md`.
- New backend tables/functions require `docs/backend-policy.md` updates.
- New deploy secrets require `docs/deploy.md` and `docs/external-services.md`
  updates.

## Suggested Order

1. Add backend tests for `health/check`, `events/track`, and
   `analytics/reportEvent`.
2. Add web component tests around integration status and smoke buttons.
3. Add mobile component tests around provider composition and smoke buttons.
4. Replace `scripts/test-or-skip.sh` package by package as real suites land.
5. Add CI once the first real test suite exists.

Last reviewed: 2026-06-06.
