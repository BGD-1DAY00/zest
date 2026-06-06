import posthog from "posthog-js";

let initialized = false;

export function hasPostHogConfig(): boolean {
  return Boolean(import.meta.env.VITE_POSTHOG_KEY);
}

export function initPostHog(): void {
  const key = import.meta.env.VITE_POSTHOG_KEY;
  if (!key || initialized || typeof window === "undefined") return;

  posthog.init(key, {
    api_host: import.meta.env.VITE_POSTHOG_HOST ?? "https://us.i.posthog.com",
    defaults: "2026-01-30",
    capture_pageview: true,
    capture_pageleave: true,
    autocapture: false,
    disable_session_recording: true,
    capture_performance: false
  });

  initialized = true;
}

export function capturePostHogEvent(
  name: string,
  properties?: Record<string, unknown>,
): void {
  if (!hasPostHogConfig()) return;
  initPostHog();
  posthog.capture(name, properties);
}

export function identifyPostHog(
  distinctId: string,
  properties?: Record<string, unknown>,
): void {
  if (!hasPostHogConfig()) return;
  initPostHog();
  posthog.identify(distinctId, properties);
}

export function resetPostHog(): void {
  if (!initialized) return;
  posthog.reset();
}
