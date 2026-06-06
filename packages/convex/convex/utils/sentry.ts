"use node";

import * as Sentry from "@sentry/node";

let initialized = false;

function sampleRate(): number {
  const value = Number(process.env.SENTRY_TRACES_SAMPLE_RATE ?? "0");
  return Number.isFinite(value) ? value : 0;
}

export function initSentry(): void {
  const dsn = process.env.SENTRY_DSN;
  if (!dsn || initialized) return;

  Sentry.init({
    dsn,
    environment: process.env.SENTRY_ENV ?? "development",
    tracesSampleRate: sampleRate(),
    sendDefaultPii: false
  });

  initialized = true;
}

export async function captureException(
  error: unknown,
  context?: { feature?: string; tags?: Record<string, string> },
): Promise<void> {
  if (!process.env.SENTRY_DSN) return;

  initSentry();
  Sentry.captureException(error, {
    tags: {
      ...(context?.tags ?? {}),
      feature: context?.feature ?? "unknown"
    }
  });
  await Sentry.flush(2000);
}
