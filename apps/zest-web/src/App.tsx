import { createSignal, For, Show } from "solid-js";
import { hasConvexConfig } from "./integrations/convex";
import {
  capturePostHogEvent,
  hasPostHogConfig,
} from "./integrations/posthog";
import {
  captureException,
  captureMessage,
  hasSentryConfig,
} from "./integrations/sentry";

type IntegrationStatus = {
  label: string;
  detail: string;
  enabled: boolean;
};

const statuses = (): IntegrationStatus[] => [
  {
    label: "Convex",
    detail: "Shared backend client is ready once VITE_CONVEX_URL is set.",
    enabled: hasConvexConfig()
  },
  {
    label: "Sentry",
    detail: "Browser error reporting is gated by VITE_SENTRY_DSN.",
    enabled: hasSentryConfig()
  },
  {
    label: "PostHog",
    detail: "Product analytics is gated by VITE_POSTHOG_KEY.",
    enabled: hasPostHogConfig()
  }
];

export function App() {
  const [lastEvent, setLastEvent] = createSignal<string | null>(null);

  function trackBootEvent() {
    capturePostHogEvent("zest_web_boot_event", { surface: "web" });
    captureMessage("zest_web_boot_event");
    setLastEvent(new Date().toISOString());
  }

  function reportTestError() {
    try {
      throw new Error("Zest web smoke error");
    } catch (error) {
      captureException(error, { feature: "web-smoke" });
      setLastEvent(new Date().toISOString());
    }
  }

  return (
    <main class="shell">
      <section class="workspace-panel">
        <div>
          <p class="eyebrow">Zest Workspace</p>
          <h1>Solid web app scaffold</h1>
          <p class="lede">
            The web app is running independently while sharing the Convex
            backend package and integration conventions with Expo.
          </p>
        </div>

        <div class="actions">
          <button type="button" onClick={trackBootEvent}>
            Track event
          </button>
          <button type="button" class="secondary" onClick={reportTestError}>
            Capture error
          </button>
        </div>

        <Show when={lastEvent()}>
          {(timestamp) => <p class="timestamp">Last smoke action: {timestamp()}</p>}
        </Show>
      </section>

      <section class="status-grid" aria-label="Integration status">
        <For each={statuses()}>
          {(status) => (
            <article class="status-card">
              <div class="status-header">
                <h2>{status.label}</h2>
                <span class={status.enabled ? "pill enabled" : "pill"}>
                  {status.enabled ? "Enabled" : "Waiting"}
                </span>
              </div>
              <p>{status.detail}</p>
            </article>
          )}
        </For>
      </section>
    </main>
  );
}
