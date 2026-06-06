import { defineTable } from "convex/server";
import { v } from "convex/values";

export const appTables = {
  appEvents: defineTable({
    name: v.string(),
    source: v.union(v.literal("web"), v.literal("mobile"), v.literal("server")),
    distinctId: v.optional(v.string()),
    properties: v.optional(v.any()),
    createdAt: v.number()
  }).index("by_createdAt", ["createdAt"])
};
