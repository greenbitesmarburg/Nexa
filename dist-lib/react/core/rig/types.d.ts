import { ReactNode } from 'react';
import { AnimationState, CharacterPalette } from '../types';
export type HandShape = "relax" | "open" | "point" | "thumb";
export type MouthShape = "smile" | "grin" | "laugh" | "talk" | "flat" | "sad" | "soft" | "skew" | "oh";
export type EyeShape = "open" | "happy" | "closed" | "wink";
/** Small overlay drawn around the character to make a state readable without sound or text. */
export type Effect = "dots" | "question" | "check" | "confetti" | "sparkles" | "heart" | "spinner" | "soundwave";
export type Prop = "magnifier" | "card";
/** Skeleton measurements. The body's vertical centre line is x = 0, y grows downwards. */
export interface Metrics {
    /** Shoulder joint. */
    sx: number;
    sy: number;
    /** Upper-arm and forearm length. */
    l1: number;
    l2: number;
    /** Half head width, ear height and chin height: what hands aim for around the face. */
    hw: number;
    ear: number;
    chin: number;
    /** Point the head tilts around. */
    neck: number;
}
/** Where a hand goes. x is measured outwards from the centre line, so one pose works for both arms. */
export interface HandTarget {
    x: number;
    y: number;
    /** Direction the fingers point: 0 down, 180 up, -90 outwards, 90 inwards. */
    h: number;
    hand: HandShape;
}
export interface Face {
    mouth: MouthShape;
    eyes: EyeShape;
    /** Upper eyelid, 0 (wide open) to 1 (closed). */
    lid: number;
    gaze: [number, number];
    /** [vertical offset, rotation]; positive rotation raises the inner end (worry). */
    browL: [number, number];
    browR: [number, number];
}
export interface Pose {
    root: {
        y: number;
        r: number;
    };
    head: {
        x: number;
        y: number;
        r: number;
    };
    /** Shoulder lift; negative is up. */
    shrug: number;
    /** R is the arm on the right of the screen. */
    R: HandTarget;
    L: HandTarget;
    face: Face;
    fx?: Effect;
    prop?: Prop;
}
export type PosePatch = {
    [K in keyof Pose]?: Pose[K] extends object ? Partial<Pose[K]> : Pose[K];
};
/** What an artwork's drawing functions receive. */
export interface Ctx {
    p: CharacterPalette;
    pose: Pose;
    state: AnimationState;
    /** Instance-unique id for gradients and clip paths. */
    id: (name: string) => string;
    /** Same, wrapped for use in fill/stroke. */
    url: (name: string) => string;
}
export interface Artwork {
    m: Metrics;
    /** Square crop used at small sizes: [x, y, side]. */
    bust: [number, number, number];
    /** Overrides the shared full-figure crop, for characters that are not standing height. */
    full?: [number, number, number];
    /** Avatar backdrop, light to dark. */
    backdrop: [string, string];
    /** Per-character timing, so personalities move differently. */
    tempo: {
        move: number;
        ease: string;
        breathe: number;
    };
    /** Personality: replaces parts of the shared pose for a state. */
    poses?: (m: Metrics) => Partial<Record<AnimationState, PosePatch>>;
    defs?: (c: Ctx) => ReactNode;
    /** Static parts that do not breathe: legs, shoes. */
    legs?: (c: Ctx) => ReactNode;
    /** Behind the torso and following the head: long hair, ponytail. */
    headBack?: (c: Ctx) => ReactNode;
    /** Behind the torso and fixed to it: tail, wings, rings. */
    back?: (c: Ctx) => ReactNode;
    torso?: (c: Ctx) => ReactNode;
    /** Everything that tilts with the head, including the face. */
    head: (c: Ctx) => ReactNode;
    /** In front of everything but the hands' effects. */
    front?: (c: Ctx) => ReactNode;
    upperArm?: (c: Ctx) => ReactNode;
    foreArm?: (c: Ctx) => ReactNode;
    hand: (c: Ctx, shape: HandShape) => ReactNode;
    floats?: boolean;
    /** Where cues sit when the default spot is taken by hair or ears: side of the head, then an outward/downward nudge. */
    cue?: {
        side?: 1 | -1;
        dx?: number;
        dy?: number;
    };
}
