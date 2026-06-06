export const postHogApiKey = process.env.EXPO_PUBLIC_POSTHOG_KEY;

export const postHogOptions = {
  host: process.env.EXPO_PUBLIC_POSTHOG_HOST ?? "https://us.i.posthog.com",
  captureApplicationLifecycleEvents: true,
  captureDeepLinks: true
};

export function hasPostHogConfig(): boolean {
  return Boolean(postHogApiKey);
}
