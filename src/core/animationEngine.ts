import type { AnimationState } from "./types";

type Listener = (state: AnimationState) => void;

const VALID_TRANSITIONS: Record<AnimationState, AnimationState[]> = {
  entering: ["idle", "greeting"],
  idle: ["greeting", "listening", "thinking", "speaking", "gesture", "loading", "exiting", "idle"],
  greeting: ["idle", "listening"],
  listening: ["thinking", "idle", "loading"],
  thinking: ["speaking", "loading", "uncertain", "idle"],
  loading: ["speaking", "thinking", "idle"],
  speaking: ["idle", "happy", "empathy", "apologising", "celebrating", "gesture", "listening"],
  gesture: ["idle", "speaking"],
  happy: ["idle", "celebrating", "speaking"],
  celebrating: ["happy", "idle"],
  empathy: ["apologising", "idle", "speaking"],
  uncertain: ["idle", "apologising", "speaking"],
  apologising: ["idle", "speaking"],
  exiting: ["idle"],
};

/**
 * Minimal finite-state machine driving character animation. Deliberately
 * dependency-free (no xstate) to keep the embeddable widget small.
 */
export class AnimationEngine {
  private state: AnimationState = "entering";
  private listeners = new Set<Listener>();
  private timer: ReturnType<typeof setTimeout> | null = null;
  private idleTimer: ReturnType<typeof setInterval> | null = null;
  readonly reducedMotion: boolean;

  constructor(opts: { reducedMotion?: boolean } = {}) {
    this.reducedMotion = !!opts.reducedMotion;
  }

  getState(): AnimationState {
    return this.state;
  }

  subscribe(fn: Listener): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  /** Request a transition. Invalid transitions fall back to "idle" rather than throwing,
   * so a bad call from the intelligence layer never freezes the character. */
  transition(next: AnimationState, holdMs?: number) {
    const allowed = VALID_TRANSITIONS[this.state]?.includes(next) || next === "idle";
    const target = allowed ? next : "idle";
    this.state = target;
    for (const fn of this.listeners) fn(target);

    if (this.timer) clearTimeout(this.timer);
    if (holdMs && target !== "idle") {
      this.timer = setTimeout(() => this.transition("idle"), holdMs);
    }
  }

  /** Starts the ambient idle loop (breathing/blink handled in CSS; this only
   * nudges an occasional subtle gesture so the character doesn't look frozen). */
  startIdleLoop(onTick?: () => void) {
    if (this.reducedMotion) return;
    if (this.idleTimer) clearInterval(this.idleTimer);
    this.idleTimer = setInterval(() => {
      if (this.state === "idle") onTick?.();
    }, 9000);
  }

  stop() {
    if (this.timer) clearTimeout(this.timer);
    if (this.idleTimer) clearInterval(this.idleTimer);
    this.listeners.clear();
  }
}

/** Maps a reply's semantic category to the animation state to play. Kept as a
 * pure function so behaviour rules / the admin dashboard can preview it. */
export function animationForReplyKind(
  kind: "greeting" | "answer" | "complaint" | "success" | "uncertain" | "searching" | "default"
): AnimationState {
  switch (kind) {
    case "greeting":
      return "greeting";
    case "complaint":
      return "empathy";
    case "success":
      return "celebrating";
    case "uncertain":
      return "uncertain";
    case "searching":
      return "loading";
    case "answer":
      return "speaking";
    default:
      return "idle";
  }
}
