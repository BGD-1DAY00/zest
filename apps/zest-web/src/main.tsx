import { render } from "solid-js/web";
import { App } from "./App";
import { initPostHog } from "./integrations/posthog";
import { initSentry } from "./integrations/sentry";
import "./styles/app.css";

initSentry();
initPostHog();

const root = document.getElementById("root");

if (!root) {
  throw new Error("Missing root element");
}

render(() => <App />, root);
