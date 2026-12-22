// Small inline SVG icons for the widget's mute/mic controls. Replaces raw
// emoji (🔇 🔊 🎤 🔴), which render with whatever emoji font/style the
// visitor's OS happens to use and look out of place next to the rest of
// the panel's flat, currentColor icon-button chrome. 20x20, stroke-based,
// no library — keeps the widget bundle dependency-light per CLAUDE.md.
import React from "react";

const base = { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

export function SpeakerIcon() {
  return (
    <svg {...base} aria-hidden="true">
      <polygon points="4 9 9 9 13 5 13 19 9 15 4 15 4 9" />
      <path d="M17 9a4 4 0 0 1 0 6" />
      <path d="M19.5 7a7.5 7.5 0 0 1 0 10" />
    </svg>
  );
}

export function SpeakerMutedIcon() {
  return (
    <svg {...base} aria-hidden="true">
      <polygon points="4 9 9 9 13 5 13 19 9 15 4 15 4 9" />
      <line x1="17" y1="9" x2="23" y2="15" />
      <line x1="23" y1="9" x2="17" y2="15" />
    </svg>
  );
}

export function MicIcon() {
  return (
    <svg {...base} aria-hidden="true">
      <rect x="9" y="2" width="6" height="12" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0" />
      <line x1="12" y1="18" x2="12" y2="22" />
      <line x1="8" y1="22" x2="16" y2="22" />
    </svg>
  );
}

export function MicListeningIcon() {
  return (
    <svg {...base} aria-hidden="true" stroke="none">
      <circle cx="12" cy="12" r="7" fill="currentColor" />
    </svg>
  );
}
