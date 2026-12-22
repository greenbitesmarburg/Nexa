import type { AnimationState } from "./types";

type Listener = (state: AnimationState) => void;

export const ANIMATION_STATES: AnimationState[] = [
  "entering", "idle", "greeting", "listening", "thinking", "searching", "loading", "speaking", "gesture",
  "recommending", "happy", "success", "celebrating", "empathy", "uncertain", "apologising", "exiting",
];

/**
 * Any reaction may follow any other: replies and host events (an order completing while the
 * character is idle) decide what plays, and poses ease between each other. The one restriction
 * is that a character on its way out can only come back in.
 */
function canTransition(from: AnimationState, to: AnimationState): boolean {
  // Replies can come from a host's own backend, so an unknown name is possible at runtime.
  if (!ANIMATION_STATES.includes(to)) return false;
  return from !== "exiting" || to === "entering" || to === "idle" || to === "greeting";
}

/** How long to hold a reply's animation: roughly as long as the text takes to read. */
export function holdForText(text: string): number {
  return Math.min(6000, Math.max(1800, text.length * 45));
}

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
    const target = canTransition(this.state, next) ? next : "idle";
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
      return "searching";
    case "answer":
      return "speaking";
    default:
      return "idle";
  }
}
