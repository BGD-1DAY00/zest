import { mutation } from "../_generated/server";
import { v } from "convex/values";

export default mutation({
  args: {
    name: v.string(),
    source: v.union(v.literal("web"), v.literal("mobile"), v.literal("server")),
    distinctId: v.optional(v.string()),
    properties: v.optional(v.any())
  },
  handler: async (ctx, args) => {
    const id = await ctx.db.insert("appEvents", {
      name: args.name,
      source: args.source,
      distinctId: args.distinctId,
      properties: args.properties,
      createdAt: Date.now()
    });

    return { id };
  }
});
