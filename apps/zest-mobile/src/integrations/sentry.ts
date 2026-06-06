import type { ComponentType } from "react";
import * as Sentry from "@sentry/react-native";

let initialized = false;

function sampleRate(): number {
  const value = Number(process.env.EXPO_PUBLIC_SENTRY_TRACES_SAMPLE_RATE ?? "0.1");
  return Number.isFinite(value) ? value : 0.1;
}

export function hasSentryConfig(): boolean {
  return Boolean(process.env.EXPO_PUBLIC_SENTRY_DSN);
}

export function initSentry(): void {
  const dsn = process.env.EXPO_PUBLIC_SENTRY_DSN;
  if (!dsn || initialized) return;

  Sentry.init({
    dsn,
    environment: process.env.EXPO_PUBLIC_SENTRY_ENV ?? "development",
    release: process.env.EXPO_PUBLIC_SENTRY_RELEASE,
    tracesSampleRate: sampleRate(),
    enableNative: true,
    sendDefaultPii: false
  });

  initialized = true;
}

export function wrapWithSentry<TProps extends object>(
  component: ComponentType<TProps>,
): ComponentType<TProps> {
  if (!hasSentryConfig()) return component;

  return Sentry.wrap(
    component as ComponentType<Record<string, unknown>>,
  ) as ComponentType<TProps>;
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
