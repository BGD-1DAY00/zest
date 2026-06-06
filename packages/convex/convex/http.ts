import { httpRouter } from "convex/server";
import healthHttp from "./http/healthHttp";

const http = httpRouter();

http.route({
  path: "/health",
  method: "GET",
  handler: healthHttp
});

export default http;
