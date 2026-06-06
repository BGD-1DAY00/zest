import type { ConfigContext, ExpoConfig } from "expo/config";

const plugins: ExpoConfig["plugins"] = ["@sentry/react-native"];

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: "Zest",
  slug: "zest",
  scheme: "zest",
  version: "0.1.0",
  orientation: "portrait",
  userInterfaceStyle: "automatic",
  assetBundlePatterns: ["**/*"],
  ios: {
    supportsTablet: true,
    bundleIdentifier: "com.zest.mobile"
  },
  android: {
    package: "com.zest.mobile"
  },
  plugins,
  extra: {
    eas: {
      projectId: process.env.EAS_PROJECT_ID
    }
  }
});
