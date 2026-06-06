# Testing

This document defines how tests are organized and run in Zest.

## Commands

Root commands:

```bash
bun run typecheck
bun run lint
bun run test
```

Project-level examples:

```bash
NAPI_RS_FORCE_WASI=1 NX_DAEMON=false bunx nx run @zest/web:typecheck
NAPI_RS_FORCE_WASI=1 NX_DAEMON=false bunx nx run @zest/mobile:typecheck
NAPI_RS_FORCE_WASI=1 NX_DAEMON=false bunx nx run @zest/convex:typecheck
```

The root scripts already include the Nx workaround prefix. Keep direct Nx
commands consistent with them.

## Current State

The scaffold has typecheck, lint, and test targets for:

- `@zest/web`
- `@zest/mobile`
- `@zest/convex`

The current `test` targets call `scripts/test-or-skip.sh`, which allows empty
test suites to pass during scaffold work. Replace that per package once real
tests exist.

Current lint is a guard script that rejects committed `*.tsbuildinfo` files.
Layer fuller linting later when the dependency and rule set are explicit.

## Placement

Tests stay beside the code they cover.

```text
src/foo.ts
src/foo.test.ts
src/components/widget.tsx
src/components/widget.test.tsx
convex/events/track.ts
convex/events/track.test.ts
```

Do not create global `unit/`, `integration/`, or `serial/` folders just to sort
test types. The package and file name already provide the context.

## Parallel By Default

Tests should be safe to run in parallel unless they share state that cannot be
isolated.

Use `*.serial.test.ts` only for tests that touch:

- real external services
- shared ports
- shared local files
- global process env mutation that cannot be scoped
- one real backend deployment

If a test is serial, leave a short comment explaining the shared resource.

## Web Tests

Near-term coverage:

- integration status rendering with keys present/missing
- `Track event` calls PostHog helper when configured
- `Capture error` calls Sentry helper when configured
- missing env keeps the app bootable

Use component tests for Solid UI behavior before adding browser e2e.

## Mobile Tests

Near-term coverage:

- provider composition with Convex present/missing
- PostHog provider only mounts when a key exists
- Sentry wrapper is no-op without a DSN
- smoke buttons call their integration helpers

React Native tests should not require a simulator for basic component behavior.

## Convex Tests

Near-term coverage:

- `events/track` writes an `appEvents` row with required fields
- `health/check` returns a stable health payload
- `analytics/reportEvent` tolerates missing PostHog config
- Sentry helper does not throw when `SENTRY_DSN` is absent

Backend tests should protect invariants, not just line coverage.

## Manual QA

Use a short daily smoke pass while the app is scaffold-level:

1. Start web with `bun run dev`.
2. Confirm the three integration cards render.
3. Click `Track event`.
4. Click `Capture error`.
5. Start mobile with `bun run mobile:dev`.
6. Confirm the three integration cards render.
7. Tap both smoke buttons.
8. Hit Convex `/health` when a deployment URL exists.

As real product flows ship, split manual QA into:

- a daily exploratory checklist
- a launch regression checklist

The daily checklist is allowed to be broad. The launch checklist should be the
small set of core flows that must pass before each release candidate.

## Bug Report Shape

For every manual failure, capture:

- date
- build or commit
- environment
- device/browser
- actor/account state
- route or screen
- exact steps
- expected result
- actual result
- screenshot or recording when visual
- console/network error when available
- whether it reproduces

Severity:

- P0: data loss, privacy/security issue, payment loss, app-wide outage
- P1: core flow blocked
- P2: feature broken with workaround
- P3: polish, copy, confusing state, one-off flake
- Gap: behavior is absent by current product scope

## CI Expectations

Before merging production code, run:

```bash
bun run typecheck
bun run lint
bun run test
```

Before a release candidate, also run the manual launch checklist once it exists.

Last reviewed: 2026-06-06.
