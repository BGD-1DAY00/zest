declare namespace NodeJS {
  interface ProcessEnv {
    EXPO_PUBLIC_CONVEX_URL?: string;
    EXPO_PUBLIC_CONVEX_SITE_URL?: string;
    EXPO_PUBLIC_SENTRY_DSN?: string;
    EXPO_PUBLIC_SENTRY_ENV?: string;
    EXPO_PUBLIC_SENTRY_RELEASE?: string;
    EXPO_PUBLIC_SENTRY_TRACES_SAMPLE_RATE?: string;
    EXPO_PUBLIC_POSTHOG_KEY?: string;
    EXPO_PUBLIC_POSTHOG_HOST?: string;
    EAS_PROJECT_ID?: string;
    SENTRY_ORG?: string;
    SENTRY_PROJECT?: string;
  }
}
