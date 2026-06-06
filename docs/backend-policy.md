# Backend Policy

This is the backend review contract for Zest. The backend is intentionally
small today, but every backend change should still name the source of truth,
name the invariants, and be reviewed against them.

## Source Of Truth

Backend code lives in:

```text
packages/convex/convex/
```

Current backend docs:

- `docs/patterns.md`
- `docs/backend-policy.md`
- `docs/sentry.md`
- `docs/posthog.md`
- `docs/external-services.md`

Generated Convex API files live in:

```text
packages/convex/convex/_generated/
```

Commit generated changes when schema or functions change.

## Current Backend Model

Current tables:

| Table | Purpose |
| --- | --- |
| `appEvents` | stores web, mobile, and server app events |

Current public functions:

| Function | Type | Purpose |
| --- | --- | --- |
| `health/check` | query | health payload for Convex clients |
| `events/track` | mutation | writes an `appEvents` row |
| `analytics/reportEvent` | Node action | sends an event to PostHog |

Current HTTP routes:

| Route | Purpose |
| --- | --- |
| `GET /health` | health payload for HTTP clients |

## Layout Rules

- One Convex function per file.
- Domain folders own domain functions.
- Schema fragments live in `schemas/`.
- `schema.ts` only composes schema fragments.
- HTTP handlers live in `http/`.
- Cross-cutting SDK wrappers live in `utils/`.
- Node actions that import Node-only packages must include `"use node"`.

## Event Invariants

For `appEvents`:

- `name` is a stable analytics/event name.
- `source` is one of `web`, `mobile`, or `server`.
- `distinctId` is optional until auth exists.
- `properties` must be privacy-safe.
- `createdAt` is server time.

Do not store:

- secrets
- access tokens
- raw emails
- free-form user content
- raw URLs with query strings
- large payloads

## Analytics Action Invariants

`analytics/reportEvent` is best-effort analytics capture.

Rules:

- Missing `POSTHOG_KEY` should not break the action.
- Unexpected PostHog failures should be captured to Sentry and rethrown.
- The event must include a `source` property.
- The fallback distinct id is `"anonymous"` until auth provides a real user id.

If this action becomes part of product-critical behavior, split product state
from analytics capture. Analytics should not be the source of truth for app
state.

## Error Reporting Invariants

Backend Sentry capture lives in:

```text
packages/convex/convex/utils/sentry.ts
```

Rules:

- Missing `SENTRY_DSN` disables capture.
- Captures in Node actions are flushed before returning.
- Captured errors should keep low-cardinality tags.
- Unexpected backend errors should usually be rethrown after capture.

## HTTP Invariants

HTTP routes are for external or non-reactive access.

Current route:

```text
GET /health
```

Rules:

- Health responses must not include secrets or deployment keys.
- Future webhook routes must validate signatures before reading business
  payloads.
- Future authenticated HTTP routes must centralize auth parsing rather than
  duplicating it per route.

## Future Domain Invariants

When real product domains are added, every backend PR should answer:

- What table is the source of truth?
- What function is the only writer for derived state?
- What reads are public, user-scoped, or admin-scoped?
- What fields are safe to expose to web/mobile clients?
- What side effects happen outside Convex?
- Are side effects after authorization and invariant checks?
- What happens if the side effect succeeds but the Convex write fails?
- What happens if the Convex write succeeds but the side effect fails?

## Future Postgres Rules

If `packages/db` is introduced:

- it is server-only
- apps do not import it
- browser/mobile bundles do not receive `DATABASE_URL`
- migrations live in `packages/db/migrations`
- database clients are not created in feature packages
- Convex remains the current source of truth unless a migration doc says
  otherwise

## Review Checklist

Use this checklist for every backend change:

- Does schema live in a domain fragment?
- Is there one function per file?
- Are generated Convex files updated?
- Are user-controlled payloads validated with Convex validators?
- Are secrets kept out of client-readable results?
- Are analytics properties privacy-safe?
- Are external side effects after authorization checks?
- Are Sentry tags low-cardinality?
- Does missing optional service config keep local startup usable?

Last reviewed: 2026-06-06.
