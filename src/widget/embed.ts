// Single-script integration entry point. Bundled by scripts/build-widget.mjs
// into dist/nexa-widget.js — a host site adds:
//
//   <script src="https://cdn.example.com/nexa-widget.js"
//           data-tenant="acme" data-character="emma"></script>
//
// or calls window.NexaWidget.init({...}) for full control. Does not touch
// the host page outside its own mount node, and loads lazily on idle so it
// never blocks the host's own render.
import React from "react";
import { createRoot } from "react-dom/client";
import { Widget, dispatchNexaEvent } from "./Widget";
import type { NexaConfig } from "../core/types";
// Bundled as raw text (see scripts/build-widget.mjs) and injected manually —
// the IIFE build has no CSS loader to apply an import's side effect for us.
import widgetCss from "./widget.css";
import characterCss from "../core/character.css";

function injectStyles() {
  if (document.getElementById("nexa-widget-styles")) return;
  const style = document.createElement("style");
  style.id = "nexa-widget-styles";
  style.textContent = widgetCss + characterCss;
  document.head.appendChild(style);
}

declare global {
  interface Window {
    NexaWidget?: {
      init: (config: NexaConfig) => void;
      destroy: () => void;
      /** Fires a host-triggered behaviour-rule event (order completed, booking
       * confirmed, etc.) for the given tenant — see Behaviour Rules' "event"
       * trigger kind. No-op if no rule is configured for that event name. */
      fireEvent: (tenantId: string, eventName: string) => void;
    };
  }
}

let root: ReturnType<typeof createRoot> | null = null;
let mountNode: HTMLElement | null = null;

function init(config: NexaConfig) {
  injectStyles();
  if (mountNode) destroy();
  mountNode = document.createElement("div");
  mountNode.id = "nexa-widget-root";
  document.body.appendChild(mountNode);
  root = createRoot(mountNode);
  root.render(React.createElement(Widget, { config }));
}

function destroy() {
  root?.unmount();
  mountNode?.remove();
  root = null;
  mountNode = null;
}

window.NexaWidget = { init, destroy, fireEvent: dispatchNexaEvent };

// Auto-init from the <script> tag's data-* attributes, if present, so the
// simplest possible integration needs zero JavaScript from the host.
function autoInit() {
  const scripts = document.querySelectorAll<HTMLScriptElement>("script[data-tenant]");
  const el = scripts[scripts.length - 1];
  if (!el) return;
  const config: NexaConfig = {
    tenantId: el.dataset.tenant!,
    character: (el.dataset.character as NexaConfig["character"]) ?? "alex",
    assistantName: el.dataset.name,
    languages: (el.dataset.languages?.split(",") as string[]) ?? ["en", "de"],
    defaultLanguage: el.dataset.defaultLanguage ?? "en",
    theme: (el.dataset.theme as NexaConfig["theme"]) ?? "light",
    brandColor: el.dataset.brandColor,
    position: (el.dataset.position as NexaConfig["position"]) ?? "bottom-right",
    supabaseUrl: el.dataset.supabaseUrl,
    supabaseAnonKey: el.dataset.supabaseAnonKey,
    widgetKey: el.dataset.widgetKey,
    intelligenceMode: "local",
  };
  init(config);
}

if (document.readyState === "complete") {
  requestIdleCallback ? requestIdleCallback(autoInit) : setTimeout(autoInit, 0);
} else {
  window.addEventListener("load", () => {
    requestIdleCallback ? requestIdleCallback(autoInit) : setTimeout(autoInit, 0);
  });
}
