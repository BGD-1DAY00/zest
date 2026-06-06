"use node";

import { action } from "../_generated/server";
import { v } from "convex/values";
import { captureServerEvent } from "../utils/posthog";
import { captureException } from "../utils/sentry";

export default action({
  args: {
    name: v.string(),
    source: v.union(v.literal("web"), v.literal("mobile"), v.literal("server")),
    distinctId: v.optional(v.string()),
    properties: v.optional(v.any())
  },
  handler: async (_ctx, args) => {
    try {
      await captureServerEvent({
        event: args.name,
        distinctId: args.distinctId ?? "anonymous",
        properties: {
          ...(args.properties as Record<string, unknown> | undefined),
          source: args.source
        }
      });
      return { ok: true };
    } catch (error) {
      await captureException(error, {
        feature: "analytics",
        tags: { source: args.source }
      });
      throw error;
    }
  }
});
