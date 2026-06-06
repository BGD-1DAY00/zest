import { ConvexClient } from "convex/browser";

let client: ConvexClient | null = null;

export function hasConvexConfig(): boolean {
  return Boolean(import.meta.env.VITE_CONVEX_URL);
}

export function getConvexClient(): ConvexClient | null {
  const url = import.meta.env.VITE_CONVEX_URL;
  if (!url) return null;

  client ??= new ConvexClient(url);
  return client;
}
