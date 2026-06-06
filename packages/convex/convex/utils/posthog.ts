"use node";

import { PostHog } from "posthog-node";

let client: PostHog | null = null;

type CaptureEvent = {
  event: string;
  distinctId: string;
  properties?: Record<string, unknown>;
};

function getPostHogClient(): PostHog | null {
  const key = process.env.POSTHOG_KEY;
  if (!key) return null;

  client ??= new PostHog(key, {
    host: process.env.POSTHOG_HOST ?? "https://us.i.posthog.com",
    flushAt: 1,
    flushInterval: 0
  });

  return client;
}

export async function captureServerEvent(event: CaptureEvent): Promise<void> {
  const posthog = getPostHogClient();
  if (!posthog) return;

  posthog.capture({
    distinctId: event.distinctId,
    event: event.event,
    properties: event.properties
  });

  await posthog.flush();
}
