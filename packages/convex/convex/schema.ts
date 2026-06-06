import { defineSchema } from "convex/server";
import { appTables } from "./schemas/app";

export default defineSchema({
  ...appTables
});
