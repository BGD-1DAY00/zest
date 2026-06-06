import * as Sentry from "@sentry/browser";

let initialized = false;

function sampleRate(): number {
  const value = Number(import.meta.env.VITE_SENTRY_TRACES_SAMPLE_RATE ?? "0.1");
  return Number.isFinite(value) ? value : 0.1;
}

export function hasSentryConfig(): boolean {
  return Boolean(import.meta.env.VITE_SENTRY_DSN);
}

export function initSentry(): void {
  const dsn = import.meta.env.VITE_SENTRY_DSN;
  if (!dsn || initialized) return;

  Sentry.init({
    dsn,
    environment: import.meta.env.VITE_SENTRY_ENV ?? import.meta.env.MODE,
    release: import.meta.env.VITE_SENTRY_RELEASE,
    integrations: [Sentry.browserTracingIntegration()],
    tracesSampleRate: sampleRate(),
    sendDefaultPii: false
  });

  initialized = true;
}

export function captureException(
  error: unknown,
  context?: { feature?: string; tags?: Record<string, string> },
): void {
  if (!hasSentryConfig()) return;
  initSentry();
  Sentry.captureException(error, {
    tags: {
      ...(context?.tags ?? {}),
      feature: context?.feature ?? "unknown"
    }
  });
}

export function captureMessage(message: string): void {
  if (!hasSentryConfig()) return;
  initSentry();
  Sentry.captureMessage(message);
}
