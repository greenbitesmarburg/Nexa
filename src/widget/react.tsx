// React / Next.js integration entry point.
// Usage: import { NexaAssistant } from "@topintech/nexa-widget";
import React from "react";
import { Widget, dispatchNexaEvent } from "./Widget";
import type { NexaConfig } from "../core/types";
import "./widget.css";
import "../core/character.css";

export type { NexaConfig } from "../core/types";
/** Fires a host-triggered behaviour-rule event for the given tenant — see
 * Behaviour Rules' "event" trigger kind. No-op if no rule matches it. */
export const fireNexaEvent = dispatchNexaEvent;

export function NexaAssistant({ config }: { config: NexaConfig }) {
  return <Widget config={config} />;
}
