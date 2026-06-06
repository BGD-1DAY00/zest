import { StatusBar } from "expo-status-bar";
import { useMemo, useState, type ReactNode } from "react";
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View
} from "react-native";
import { ConvexProvider } from "convex/react";
import { PostHogProvider } from "posthog-react-native";
import {
  convexClient,
  hasConvexConfig
} from "./src/integrations/convex";
import {
  hasPostHogConfig,
  postHogApiKey,
  postHogOptions
} from "./src/integrations/posthog";
import {
  captureException,
  captureMessage,
  hasSentryConfig,
  initSentry,
  wrapWithSentry
} from "./src/integrations/sentry";

initSentry();

type IntegrationStatus = {
  label: string;
  detail: string;
  enabled: boolean;
};

function Providers({ children }: { children: ReactNode }) {
  const withConvex = convexClient ? (
    <ConvexProvider client={convexClient}>{children}</ConvexProvider>
  ) : (
    children
  );

  if (!hasPostHogConfig() || !postHogApiKey) return withConvex;

  return (
    <PostHogProvider apiKey={postHogApiKey} options={postHogOptions}>
      {withConvex}
    </PostHogProvider>
  );
}

function App() {
  const [lastEvent, setLastEvent] = useState<string | null>(null);
  const statuses = useMemo<IntegrationStatus[]>(
    () => [
      {
        label: "Convex",
        detail: "Shared backend client is ready once EXPO_PUBLIC_CONVEX_URL is set.",
        enabled: hasConvexConfig()
      },
      {
        label: "Sentry",
        detail: "Native error reporting is gated by EXPO_PUBLIC_SENTRY_DSN.",
        enabled: hasSentryConfig()
      },
      {
        label: "PostHog",
        detail: "Mobile analytics is gated by EXPO_PUBLIC_POSTHOG_KEY.",
        enabled: hasPostHogConfig()
      }
    ],
    [],
  );

  function trackBootEvent() {
    captureMessage("zest_mobile_boot_event");
    setLastEvent(new Date().toISOString());
  }

  function reportTestError() {
    try {
      throw new Error("Zest mobile smoke error");
    } catch (error) {
      captureException(error, { feature: "mobile-smoke" });
      setLastEvent(new Date().toISOString());
    }
  }

  return (
    <Providers>
      <SafeAreaView style={styles.safeArea}>
        <StatusBar style="dark" />
        <ScrollView contentContainerStyle={styles.container}>
          <View style={styles.panel}>
            <Text style={styles.eyebrow}>Zest Workspace</Text>
            <Text style={styles.title}>Expo mobile app scaffold</Text>
            <Text style={styles.lede}>
              The mobile app is initialized with Expo and shares Convex,
              Sentry, and PostHog conventions with the Solid web app.
            </Text>

            <View style={styles.actions}>
              <Pressable style={styles.button} onPress={trackBootEvent}>
                <Text style={styles.buttonText}>Track event</Text>
              </Pressable>
              <Pressable style={styles.secondaryButton} onPress={reportTestError}>
                <Text style={styles.buttonText}>Capture error</Text>
              </Pressable>
            </View>

            {lastEvent ? (
              <Text style={styles.timestamp}>Last smoke action: {lastEvent}</Text>
            ) : null}
          </View>

          <View style={styles.statusGrid}>
            {statuses.map((status) => (
              <View style={styles.statusCard} key={status.label}>
                <View style={styles.statusHeader}>
                  <Text style={styles.statusTitle}>{status.label}</Text>
                  <Text
                    style={[
                      styles.pill,
                      status.enabled ? styles.enabledPill : undefined
                    ]}
                  >
                    {status.enabled ? "Enabled" : "Waiting"}
                  </Text>
                </View>
                <Text style={styles.statusDetail}>{status.detail}</Text>
              </View>
            ))}
          </View>
        </ScrollView>
      </SafeAreaView>
    </Providers>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#eef3ef"
  },
  container: {
    padding: 20,
    gap: 16
  },
  panel: {
    gap: 18,
    borderWidth: 1,
    borderColor: "#c8d4ca",
    borderRadius: 8,
    backgroundColor: "#ffffff",
    padding: 24
  },
  eyebrow: {
    color: "#10684a",
    fontSize: 12,
    fontWeight: "800",
    textTransform: "uppercase"
  },
  title: {
    color: "#17201d",
    fontSize: 38,
    fontWeight: "800",
    lineHeight: 42
  },
  lede: {
    color: "#53635f",
    fontSize: 16,
    lineHeight: 24
  },
  actions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10
  },
  button: {
    minHeight: 44,
    justifyContent: "center",
    borderRadius: 8,
    backgroundColor: "#10684a",
    paddingHorizontal: 18
  },
  secondaryButton: {
    minHeight: 44,
    justifyContent: "center",
    borderRadius: 8,
    backgroundColor: "#243432",
    paddingHorizontal: 18
  },
  buttonText: {
    color: "#ffffff",
    fontWeight: "800"
  },
  timestamp: {
    color: "#53635f",
    fontSize: 13
  },
  statusGrid: {
    gap: 12
  },
  statusCard: {
    minHeight: 128,
    gap: 12,
    borderWidth: 1,
    borderColor: "#c8d4ca",
    borderRadius: 8,
    backgroundColor: "#fbfcfa",
    padding: 18
  },
  statusHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12
  },
  statusTitle: {
    color: "#17201d",
    fontSize: 17,
    fontWeight: "800"
  },
  statusDetail: {
    color: "#53635f",
    fontSize: 14,
    lineHeight: 21
  },
  pill: {
    overflow: "hidden",
    borderRadius: 999,
    backgroundColor: "#e5e8e4",
    color: "#53635f",
    paddingHorizontal: 10,
    paddingVertical: 5,
    fontSize: 12,
    fontWeight: "800"
  },
  enabledPill: {
    backgroundColor: "#d7f4df",
    color: "#10684a"
  }
});

export default wrapWithSentry(App);
