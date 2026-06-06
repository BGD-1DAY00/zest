# Zest Patterns

This is the architecture contract for Zest: directory layout, package
ownership, Nx behavior, integration boundaries, and backend conventions.

Rule of the road: when code changes architecture, package ownership, directory
shape, or cross-cutting integration behavior, update this file in the same
changeset.

## 1. Stack

- Nx monorepo with bun workspaces.
- Root package manager: `bun@1.3.5`.
- Web app: SolidJS on Vite in `apps/zest-web`.
- Mobile app: Expo React Native in `apps/zest-mobile`.
- Backend: one shared Convex package in `packages/convex`.
- Error reporting: Sentry in web, mobile, and Convex Node actions.
- Product analytics: PostHog in web, mobile, and Convex Node actions.
- Database: Convex is the current app database. Postgres is not installed yet.
  If Postgres is added, it gets a server-only package boundary described below.

Nx commands must keep the same Node 25 workaround used by the root scripts:

```bash
NAPI_RS_FORCE_WASI=1 NX_DAEMON=false bunx nx ...
```

The root scripts already include that prefix. Direct Nx commands should also
include it until the local Nx/native graph issue is gone.

## 2. Directory Layout

Current shape:

```text
zest/
|-- apps/
|   |-- zest-web/               # Solid/Vite deployable web app
|   |   |-- src/
|   |   |   |-- App.tsx
|   |   |   |-- integrations/   # app-local SDK wiring
|   |   |   `-- styles/
|   |   |-- package.json
|   |   |-- project.json
|   |   `-- tsconfig.json
|   `-- zest-mobile/            # Expo deployable mobile app
|       |-- src/integrations/   # app-local SDK wiring
|       |-- App.tsx
|       |-- app.config.ts
|       |-- package.json
|       |-- project.json
|       `-- tsconfig.json
|-- packages/
|   `-- convex/                 # single backend package and deploy target
|       |-- convex/
|       |   |-- schema.ts
|       |   |-- schemas/
|       |   |-- analytics/
|       |   |-- events/
|       |   |-- health/
|       |   |-- http/
|       |   `-- utils/
|       |-- package.json
|       |-- project.json
|       `-- tsconfig.json
|-- docs/
|-- scripts/
|-- nx.json
|-- tsconfig.base.json
`-- package.json
```

Target shape as the app grows:

```text
packages/
|-- convex/                     # central Convex backend
|-- platform/                   # interfaces, pure helpers, providers
|-- ui/                         # reusable primitives and UI infrastructure
|-- features/
|   `-- <feature>/              # feature packages when app surfaces warrant it
`-- db/                         # future Postgres only, server-side only
```

Do not create target packages speculatively. Add them when code has a real
second consumer or a real boundary problem.

## 3. Nx Project Contract

Every deployable app and shared package has:

- `package.json`
- `project.json`
- `tsconfig.json`
- a package name under the `@zest/*` namespace
- a concrete Nx project name matching that package name

Apps live under `apps/*`. Shared code lives under `packages/*`. Apps should not
import from other apps.

Root scripts are the normal entry points:

```bash
bun run dev
bun run mobile:dev
bun run convex:dev
bun run build
bun run typecheck
bun run lint
bun run test
```

Project targets should remain small wrappers around the underlying tool:

- web `dev`: Vite
- mobile `dev`: Expo
- Convex `dev` and `deploy`: Convex CLI
- `typecheck`: `tsc --noEmit`
- `lint`: guard scripts until a fuller lint stack is installed
- `test`: local package test command or `scripts/test-or-skip.sh`

## 4. App Shells

Apps own runtime composition, platform-specific SDK setup, and framework entry
points.

`apps/zest-web` owns:

- Vite/Solid boot in `src/main.tsx`.
- Solid UI composition in `src/App.tsx`.
- Browser SDK wiring in `src/integrations/*`.
- Web-only environment variables with the `VITE_` prefix.

`apps/zest-mobile` owns:

- Expo boot in `index.ts`.
- React Native UI composition in `App.tsx`.
- Expo config in `app.config.ts`.
- Native SDK wiring in `src/integrations/*`.
- Mobile public environment variables with the `EXPO_PUBLIC_` prefix.

App-local `integrations/` modules are allowed to import concrete SDKs. Feature
packages should not.

## 5. Feature Package Contract

When Zest gets feature packages, each one uses this shape:

```text
packages/features/<name>/
|-- package.json
|-- project.json
|-- tsconfig.json
|-- README.md
`-- src/
    |-- index.ts                # only public surface
    |-- components/
    |-- hooks/
    |-- lib/
    `-- errors.ts
```

The package's `dependencies` block is part of the architecture. A feature may
depend on `@zest/convex`, `@zest/platform`, and `@zest/ui` when those packages
exist. It may not depend on another `@zest/feature-*` package.

Feature packages should not import:

- `posthog-js`
- `posthog-react-native`
- `posthog-node`
- `@sentry/*`
- database clients
- app-local files from `apps/*`

They consume analytics, errors, links, and runtime services through platform
interfaces.

## 6. Platform Package

`packages/platform` does not exist yet. When it is needed, it owns interfaces
and pure helpers only:

```text
packages/platform/src/
|-- analytics.ts
|-- errors.ts
|-- logger.ts
|-- auth.ts
|-- links.ts
|-- native.ts
|-- rate-limits.ts
`-- feature-flags.ts
```

Anything swappable, mockable, or injected at app composition time goes through
platform. The app implements the concrete client; features consume the
interface.

Examples:

- Sentry becomes `ErrorReporter`.
- PostHog becomes `AnalyticsClient`.
- Native storage or push registration becomes a platform adapter.
- Link builders live here when multiple features need canonical route strings.

## 7. UI Package

`packages/ui` does not exist yet. When repeated UI appears across app surfaces,
it owns primitives and app-shell UI infrastructure:

- buttons, fields, status badges, empty states
- toast provider and hook
- modal provider and hook
- command palette provider and hook
- shared layout primitives

It does not own business state, Convex queries, analytics events, or app routes.

## 8. Convex Backend

`packages/convex` is the central backend. Keep one Convex package and one deploy
target until there is a hard operational reason to split.

Current layout:

```text
packages/convex/convex/
|-- schema.ts
|-- schemas/app.ts
|-- events/track.ts
|-- analytics/reportEvent.ts
|-- health/check.ts
|-- http.ts
|-- http/healthHttp.ts
`-- utils/
    |-- posthog.ts
    `-- sentry.ts
```

Rules:

- One Convex function per file.
- File name should match the function export/default purpose.
- Schema fragments live in `schemas/` and are imported by `schema.ts`.
- HTTP actions live under `http/` and are registered in `http.ts`.
- Cross-cutting SDK wrappers live in `utils/`.
- Generated files under `_generated/` are committed when Convex codegen changes.

Current backend tables:

- `appEvents`: smoke/product event records for web, mobile, or server sources.

As domains grow, add domain folders rather than broad utility drawers.

## 9. Future Postgres Boundary

There is no Postgres integration in this repo today. If Zest adds Postgres, it
must be server-only and isolated under `packages/db`.

Target shape:

```text
packages/db/
|-- package.json
|-- project.json
|-- tsconfig.json
|-- migrations/
`-- src/
    |-- client.ts
    |-- schema/
    |-- queries/
    `-- index.ts
```

Rules:

- Web and mobile never connect directly to Postgres.
- Browser/mobile bundles must not import `@zest/db`.
- `DATABASE_URL` and migration credentials are server-only secrets.
- Migrations live with the package that owns the database schema.
- Convex actions, Workers, API routes, or backend jobs may import the database
  package only when they run in a trusted server context.

If Convex remains the system of record, do not add Postgres for reporting
alone until the reporting read model is clear.

## 10. Cross-Cutting Concerns

Use the right home for each flavor.

| Flavor | Examples | Home | Mechanism |
| --- | --- | --- | --- |
| Infrastructure services | analytics, errors, logs, current user, feature flags | `packages/platform` | interface, provider, hook |
| Data aggregators | notifications, search, audit, activity, unread | Convex tables and reader features | shared writers, query readers |
| Behavioral protocols | permissions, links, rate limits, native variants | `packages/platform` and backend helpers | pure types/functions |
| UI infrastructure | toasts, modals, command palette | `packages/ui` | provider and hook |

The current code has app-local implementations for Sentry and PostHog. That is
correct while there are no feature packages. Move them behind `platform` when
features need them.

## 11. Naming And Imports

- Files: kebab-case for React/Solid components where practical.
- Convex functions: camelCase files matching function names.
- Components: PascalCase exports.
- Hooks: `useX` exports.
- Types: PascalCase, no `I` prefix.
- Constants: `SCREAMING_SNAKE_CASE` only for true constants.

Import rules:

- Apps may import packages.
- Packages may not import apps.
- Feature packages may not import other feature packages.
- Platform may not import feature packages.
- UI may not import feature packages or backend clients.
- Concrete SDK imports belong in apps, Convex backend utilities, or future
  server-only packages.

## 12. Error Handling

Error reporting is required at the boundary where failures are observed:

- Web captures through `apps/zest-web/src/integrations/sentry.ts`.
- Mobile captures through `apps/zest-mobile/src/integrations/sentry.ts`.
- Convex Node actions capture and flush through
  `packages/convex/convex/utils/sentry.ts`.

Do not swallow errors after capturing them unless the user flow is explicitly
best-effort. Backend actions that capture unexpected failures should rethrow so
callers and observability agree.

When feature packages exist, features should call a platform error reporter
instead of importing Sentry.

## 13. Analytics

PostHog setup and event policy live in `docs/posthog.md`.

Current app events are smoke-level:

- `zest_web_boot_event`
- `zest_mobile_boot_event` as a Sentry message only today
- server-side `analytics/reportEvent`
- stored Convex event records through `events/track`

Adding a product event requires:

1. Add or update the capture site.
2. Add the event to `docs/posthog.md`.
3. Keep properties low-cardinality and privacy-safe.

## 14. Native Variants

Native file variants are documented in `docs/native-variants.md`.

Do not add `.native.ts` files speculatively. Add them when a shared package has
a real platform split. Examples include secure storage, push registration,
native-only analytics metadata, or platform-specific auth persistence.

## 15. File Size And Tests

Use the 350-line rule as pressure relief. If a source file approaches 350 lines,
split by responsibility before adding more behavior.

Tests live beside the code they cover:

- `*.test.ts`
- `*.test.tsx`
- `*.serial.test.ts` only when a test must not run in parallel

Test policy lives in `docs/testing.md`.

## 16. Failure Modes To Design Against

- Apps slowly become shared libraries. Move reusable code into packages.
- Feature packages import each other. Use platform, UI, or backend tables
  instead.
- Convex becomes a junk drawer. Keep domain folders and one function per file.
- SDKs leak into feature packages. Use platform interfaces.
- Postgres gets added from an app. Keep it server-only in `packages/db`.
- Docs drift from code. Update docs in the same changeset as architectural
  changes.

Last reviewed: 2026-06-06.
