import { AnimationState } from './types';
type Listener = (state: AnimationState) => void;
export declare const ANIMATION_STATES: AnimationState[];
/** How long to hold a reply's animation: roughly as long as the text takes to read. */
export declare function holdForText(text: string): number;
/**
 * Minimal finite-state machine driving character animation. Deliberately
 * dependency-free (no xstate) to keep the embeddable widget small.
 */
export declare class AnimationEngine {
    private state;
    private listeners;
    private timer;
    private idleTimer;
    readonly reducedMotion: boolean;
    constructor(opts?: {
        reducedMotion?: boolean;
    });
    getState(): AnimationState;
    subscribe(fn: Listener): () => void;
    /** Request a transition. Invalid transitions fall back to "idle" rather than throwing,
     * so a bad call from the intelligence layer never freezes the character. */
    transition(next: AnimationState, holdMs?: number): void;
    /** Starts the ambient idle loop (breathing/blink handled in CSS; this only
     * nudges an occasional subtle gesture so the character doesn't look frozen). */
    startIdleLoop(onTick?: () => void): void;
    stop(): void;
}
/** Maps a reply's semantic category to the animation state to play. Kept as a
 * pure function so behaviour rules / the admin dashboard can preview it. */
export declare function animationForReplyKind(kind: "greeting" | "answer" | "complaint" | "success" | "uncertain" | "searching" | "default"): AnimationState;
export {};
