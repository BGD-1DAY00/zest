# PostHog

This is the source of truth for Zest product analytics. It covers SDK wiring,
privacy defaults, identity, and the event catalog.

## Runtime Wiring

| Layer | File | SDK | Purpose |
| --- | --- | --- | --- |
| Web | `apps/zest-web/src/integrations/posthog.ts` | `posthog-js` | browser product events |
| Web boot | `apps/zest-web/src/main.tsx` | app integration module | initializes PostHog before rendering |
| Mobile | `apps/zest-mobile/src/integrations/posthog.ts` | `posthog-react-native` options | native provider configuration |
| Mobile provider | `apps/zest-mobile/App.tsx` | `PostHogProvider` | wraps the app when a key exists |
| Convex Node actions | `packages/convex/convex/utils/posthog.ts` | `posthog-node` | server-side event capture |
| Convex action | `packages/convex/convex/analytics/reportEvent.ts` | backend helper | reports server events to PostHog |
| Convex mutation | `packages/convex/convex/events/track.ts` | Convex table write | stores app event records |

PostHog is wired in code but not provisioned yet. See
`docs/external-services.md`.

## Environment Variables

Web:

```text
VITE_POSTHOG_KEY=
VITE_POSTHOG_HOST=https://us.i.posthog.com
```

Mobile:

```text
EXPO_PUBLIC_POSTHOG_KEY=
EXPO_PUBLIC_POSTHOG_HOST=https://us.i.posthog.com
```

Convex:

```text
POSTHOG_KEY=
POSTHOG_HOST=https://us.i.posthog.com
```

Missing keys disable capture instead of failing boot.

## Client Defaults

Web currently initializes with:

- `capture_pageview: true`
- `capture_pageleave: true`
- `autocapture: false`
- `disable_session_recording: true`
- `capture_performance: false`

Mobile currently enables:

- application lifecycle events
- deep link capture

Do not enable autocapture or session recording without a privacy review. Zest
will have user-entered content, and analytics must not collect it by accident.

## Identity

Use a stable backend user id as `distinctId` when auth exists.

Do not use email as the distinct id. If email is needed for support analysis,
set it as a person property only after consent and privacy review.

Anonymous events may use:

- PostHog's anonymous id on clients
- `"anonymous"` in backend best-effort events

When identity changes:

- call identify after login/signup
- call reset on sign-out
- avoid merging unrelated browser/mobile users

## Event Naming

Use:

```text
domain.action_past_tense
```

Examples:

- `auth.signed_in`
- `recipe.created`
- `plan.shared`
- `checkout.started`

The current smoke event `zest_web_boot_event` is allowed only as a scaffold
event. Replace scaffold names with domain names as real product surfaces ship.

## Property Rules

Allowed:

- booleans
- small enums
- counts
- coarse durations
- coarse surface names
- feature flags

Avoid:

- emails
- phone numbers
- free-form text
- raw URLs
- raw search queries
- user-generated content
- secrets or tokens
- high-cardinality object ids unless needed for a debug-only event

Price-like values should be numeric cents plus currency, not formatted strings.
Text lengths should be bucketed when possible.

## Event Catalog

| Event | Source | Status | Required properties | Notes |
| --- | --- | --- | --- | --- |
| `zest_web_boot_event` | web | scaffold | `surface` | Smoke button in `apps/zest-web/src/App.tsx`; replace with product event later. |
| `zest_mobile_boot_event` | mobile | scaffold | none | Currently captured as a Sentry message only, not a PostHog event. |
| custom `analytics/reportEvent.name` | Convex | scaffold | `source` | Server-side passthrough action. Add named rows here before using for product analytics. |
| custom `events/track.name` | Convex | scaffold | `source` | Stored in `appEvents`; useful as local event ledger. |

Adding a new event requires a row in this table in the same changeset.

## Backend Event Flow

Use `analytics/reportEvent` for server-side PostHog capture when the event does
not need to be stored in Convex.

Use `events/track` when the event should be part of the Convex application data
or local event ledger.

If both are needed, keep the write and capture ordering explicit. Do not make
PostHog success a prerequisite for core application state unless analytics is
the product behavior being tested.

## Future Platform Interface

When `packages/platform` exists, feature packages should consume analytics
through an `AnalyticsClient` interface:

```ts
type AnalyticsClient = {
  capture(name: string, properties?: Record<string, unknown>): void;
  identify(distinctId: string, properties?: Record<string, unknown>): void;
  reset(): void;
};
```

The concrete web/mobile/PostHog SDKs stay in app shells.

## Review Checklist

- Is the event in the catalog?
- Is the name stable and domain-shaped?
- Are properties low-cardinality?
- Is user content excluded?
- Is identity stable and not email-based?
- Does missing PostHog config keep the app usable?

Last reviewed: 2026-06-06.
