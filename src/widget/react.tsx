// React / Next.js integration entry point.
// Usage: import { NexaAssistant } from "@topintech/nexa-widget";
import React from "react";
import { Widget } from "./Widget";
import type { NexaConfig } from "../core/types";
import "./widget.css";

export type { NexaConfig } from "../core/types";

export function NexaAssistant({ config }: { config: NexaConfig }) {
  return <Widget config={config} />;
}
