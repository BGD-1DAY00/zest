# Sentry

This is the source of truth for Zest error reporting, tracing, release labels,
and source-map expectations.

## Runtime Wiring

| Layer | File | SDK | Purpose |
| --- | --- | --- | --- |
| Web | `apps/zest-web/src/integrations/sentry.ts` | `@sentry/browser` | browser exceptions, messages, browser tracing |
| Web boot | `apps/zest-web/src/main.tsx` | app integration module | initializes Sentry before rendering |
| Mobile | `apps/zest-mobile/src/integrations/sentry.ts` | `@sentry/react-native` | native exceptions, messages, native wrapping |
| Mobile config | `apps/zest-mobile/app.config.ts` | Expo plugin | enables Sentry Expo integration |
| Convex Node actions | `packages/convex/convex/utils/sentry.ts` | `@sentry/node` | backend action exceptions with flush |

## Provisioned Projects

Current provisioned Sentry projects are listed in `docs/external-services.md`:

- `zest-web`
- `zest-mobile`
- `zest-convex`

Use separate projects so web, native, and backend issue streams remain
separable.

## Environment Variables

Web:

```text
VITE_SENTRY_DSN=
VITE_SENTRY_ENV=
VITE_SENTRY_RELEASE=
VITE_SENTRY_TRACES_SAMPLE_RATE=0.1
```

Mobile:

```text
EXPO_PUBLIC_SENTRY_DSN=
EXPO_PUBLIC_SENTRY_ENV=
EXPO_PUBLIC_SENTRY_RELEASE=
EXPO_PUBLIC_SENTRY_TRACES_SAMPLE_RATE=0.1
SENTRY_ORG=
SENTRY_PROJECT=zest-mobile
SENTRY_AUTH_TOKEN=        # build/CI secret only
```

Convex:

```text
SENTRY_DSN=
SENTRY_ENV=
SENTRY_TRACES_SAMPLE_RATE=0
```

DSNs are public routing keys. `SENTRY_AUTH_TOKEN` is a secret and must not be
committed or exposed to the browser/mobile runtime.

## Runtime Defaults

All runtimes must keep:

- `sendDefaultPii: false`
- conservative trace sampling
- no session replay without a privacy review
- no raw request bodies, tokens, emails, or user-generated content in tags

Current defaults:

- Web traces default to `0.1`.
- Mobile traces default to `0.1`.
- Convex traces default to `0`.
- Missing DSNs disable capture instead of blocking startup.

## Capture Rules

Use the local integration module at the runtime boundary:

- Web code calls `captureException` from `apps/zest-web/src/integrations/sentry.ts`.
- Mobile code calls `captureException` from
  `apps/zest-mobile/src/integrations/sentry.ts`.
- Convex Node actions call `captureException` from
  `packages/convex/convex/utils/sentry.ts`.

Convex actions should await `Sentry.flush()` after capture. The current helper
flushes for up to 2000 ms.

When `packages/platform` exists, feature packages should call a platform
`ErrorReporter` interface. They should not import Sentry SDKs directly.

## Tag Policy

Allowed tags:

- `feature`
- `surface`
- `operation`
- low-cardinality state names

Avoid tags with high cardinality:

- user ids
- emails
- URLs with query strings
- free-form input
- object ids that can explode issue cardinality

Put sensitive or high-cardinality details in local logs, not Sentry tags.

## Source Maps And Releases

Web release naming should use `VITE_SENTRY_RELEASE` when builds become
deployment-backed.

Mobile release naming should use `EXPO_PUBLIC_SENTRY_RELEASE` and EAS build
metadata. Source-map upload requires `SENTRY_AUTH_TOKEN` in the build
environment.

Convex backend release naming can use `SENTRY_ENV` and deploy metadata once CI
exists. Do not block Convex deploys on release creation until CI owns it.

## Smoke Checks

Web:

1. Set `VITE_SENTRY_DSN`.
2. Run `bun run dev`.
3. Click `Capture error` in the web app.
4. Confirm the issue appears in `zest-web`.

Mobile:

1. Set `EXPO_PUBLIC_SENTRY_DSN`.
2. Run `bun run mobile:dev`.
3. Tap `Capture error`.
4. Confirm the issue appears in `zest-mobile`.

Convex:

1. Set `SENTRY_DSN` in `packages/convex/.env` or the Convex environment.
2. Trigger a failing Node action that uses the helper.
3. Confirm the issue appears in `zest-convex`.

## Review Checklist

- Does new error capture preserve user privacy?
- Does backend capture rethrow unexpected failures?
- Does a feature package avoid importing Sentry directly?
- Are release and environment labels set by the runtime, not hardcoded?
- Are source-map secrets kept out of public env files?

Last reviewed: 2026-06-06.
