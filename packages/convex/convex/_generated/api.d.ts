/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as analytics_reportEvent from "../analytics/reportEvent.js";
import type * as events_track from "../events/track.js";
import type * as health_check from "../health/check.js";
import type * as http from "../http.js";
import type * as http_healthHttp from "../http/healthHttp.js";
import type * as schemas_app from "../schemas/app.js";
import type * as utils_posthog from "../utils/posthog.js";
import type * as utils_sentry from "../utils/sentry.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  "analytics/reportEvent": typeof analytics_reportEvent;
  "events/track": typeof events_track;
  "health/check": typeof health_check;
  http: typeof http;
  "http/healthHttp": typeof http_healthHttp;
  "schemas/app": typeof schemas_app;
  "utils/posthog": typeof utils_posthog;
  "utils/sentry": typeof utils_sentry;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
