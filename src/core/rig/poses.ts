import type { AnimationState } from "../types";
import type { Artwork, Face, HandTarget, Metrics, Pose, PosePatch } from "./types";

const face = (f: Partial<Face> = {}): Face => ({
  mouth: "smile", eyes: "open", lid: 0.14, gaze: [0, 0], browL: [0, 0], browR: [0, 0], ...f,
});

const pose = (p: PosePatch, rest: HandTarget): Pose => ({
  root: { y: 0, r: 0, ...p.root },
  head: { x: 0, y: 0, r: 0, ...p.head },
  shrug: p.shrug ?? 0,
  R: { ...rest, ...p.R },
  L: { ...rest, ...p.L },
  face: face(p.face as Partial<Face>),
  fx: p.fx,
  prop: p.prop,
});

/** The shared acting for every state, expressed against a skeleton's measurements. */
function basePoses(m: Metrics): Record<AnimationState, PosePatch> {
  const chest = m.sy + 26;
  return {
    entering: { face: { mouth: "smile" } },
    idle: {},
    exiting: { R: { x: m.sx + 24, y: m.sy - 26, h: -168, hand: "open" }, face: { mouth: "smile", eyes: "happy" } },
    greeting: {
      head: { r: 5 },
      R: { x: m.sx + 31, y: m.sy - 34, h: -166, hand: "open" },
      face: { mouth: "grin", browL: [-3, 0], browR: [-3, 0], lid: 0 },
    },
    listening: {
      head: { x: 3, r: 9 },
      R: { x: m.hw + 9, y: m.ear + 15, h: 172, hand: "relax" },
      face: { mouth: "soft", browL: [-3, 3], browR: [-4, 3], gaze: [-1, 0], lid: 0 },
      fx: "soundwave",
    },
    thinking: {
      head: { r: -6 },
      R: { x: 13, y: m.chin + 14, h: 160, hand: "point" },
      L: { x: -14, y: m.sy + 38, h: 80, hand: "relax" },
      face: { mouth: "flat", gaze: [2.4, -3.4], browL: [-1, -4], browR: [-5, 6], lid: 0.05 },
      fx: "dots",
    },
    loading: {
      R: { x: m.sx + 18, y: m.sy + 22, h: -100, hand: "open" },
      face: { mouth: "smile", gaze: [3, 1.6], browL: [-1, 0], browR: [-1, 0] },
      fx: "spinner",
    },
    searching: {
      head: { x: 2, r: 4 },
      R: { x: 21, y: m.ear + 32, h: 186, hand: "relax" },
      face: { mouth: "oh", gaze: [1, 0], browL: [2, -5], browR: [-5, 4], lid: 0.05 },
      prop: "magnifier",
    },
    speaking: {
      head: { r: 2 },
      R: { x: m.sx + 17, y: m.sy + 19, h: -128, hand: "open" },
      face: { mouth: "talk", browL: [-2, 0], browR: [-2, 0], lid: 0.02 },
    },
    gesture: {
      head: { x: 3, r: 5 },
      R: { x: m.sx + 40, y: m.sy - 14, h: -112, hand: "point" },
      face: { mouth: "grin", gaze: [3.4, -0.6], browL: [-2, 0], browR: [-3, 0], lid: 0.02 },
    },
    recommending: {
      head: { r: 6 },
      R: { x: m.sx + 24, y: m.sy + 8, h: -112, hand: "open" },
      face: { mouth: "grin", gaze: [2.8, 0.2], browL: [-2, 0], browR: [-3, 0], lid: 0.05 },
      prop: "card",
    },
    happy: {
      head: { r: -5 },
      R: { x: 13, y: m.sy + 10, h: 158, hand: "relax" },
      L: { x: 13, y: m.sy + 10, h: 158, hand: "relax" },
      face: { mouth: "grin", eyes: "happy", browL: [-3, 0], browR: [-3, 0] },
      fx: "sparkles",
    },
    success: {
      head: { r: 5 },
      R: { x: m.sx + 15, y: m.sy + 6, h: -178, hand: "thumb" },
      face: { mouth: "grin", eyes: "wink", browL: [-3, 0], browR: [0, 0], lid: 0 },
      fx: "check",
    },
    celebrating: {
      root: { y: 1, r: 0 },
      head: { r: 0, y: -1 },
      R: { x: m.sx + 24, y: m.sy - 40, h: -165, hand: "open" },
      L: { x: m.sx + 24, y: m.sy - 40, h: -165, hand: "open" },
      face: { mouth: "laugh", eyes: "happy", browL: [-5, 0], browR: [-5, 0] },
      fx: "confetti",
    },
    empathy: {
      head: { x: -2, y: 2, r: -9 },
      R: { x: 7, y: chest - 4, h: 98, hand: "relax" },
      face: { mouth: "soft", browL: [-1, 13], browR: [-1, 13], lid: 0.2, gaze: [0, 0.6] },
      fx: "heart",
    },
    uncertain: {
      head: { x: -2, r: -10 },
      shrug: -5,
      R: { x: m.sx + 27, y: m.sy + 19, h: -118, hand: "open" },
      L: { x: m.sx + 27, y: m.sy + 19, h: -118, hand: "open" },
      face: { mouth: "skew", gaze: [2.6, -1.8], browL: [1, 9], browR: [-6, 3], lid: 0.06 },
      fx: "question",
    },
    apologising: {
      root: { y: 2, r: 0 },
      head: { y: 8, r: -4 },
      R: { x: 3, y: chest - 6, h: 172, hand: "relax" },
      L: { x: 3, y: chest - 6, h: 172, hand: "relax" },
      face: { mouth: "sad", eyes: "closed", browL: [1, 16], browR: [1, 16] },
    },
  };
}

const cache = new WeakMap<Artwork, Map<AnimationState, Pose>>();

/** Resolves the pose for a state: shared acting, then the character's own idle stance and quirks. */
export function resolvePose(art: Artwork, state: AnimationState): Pose {
  let byState = cache.get(art);
  if (!byState) cache.set(art, (byState = new Map()));
  let out = byState.get(state);
  if (out) return out;

  const { m } = art;
  const base = basePoses(m);
  const own = art.poses?.(m) ?? {};
  // A state that leaves an arm alone keeps the character's own resting stance.
  const rest: HandTarget = { x: m.sx + 9, y: m.sy + m.l1 + m.l2 - 6, h: -4, hand: "relax" };
  const a = base[state] ?? {};
  const b = own[state] ?? {};
  const merged: PosePatch = {
    ...a, ...b,
    root: { ...a.root, ...b.root },
    head: { ...a.head, ...b.head },
    face: { ...a.face, ...b.face },
    R: { ...own.idle?.R, ...a.R, ...b.R },
    L: { ...own.idle?.L, ...a.L, ...b.L },
  };
  out = pose(merged, rest);
  byState.set(state, out);
  return out;
}

const DEG = 180 / Math.PI;
const norm = (a: number) => ((((a + 180) % 360) + 360) % 360) - 180;

/** Two-bone IK: joint angles that put the wrist on the target. Limbs are drawn pointing down (+y). */
export function solveArm(m: Metrics, t: HandTarget): [shoulder: number, elbow: number, wrist: number] {
  const dx = t.x - m.sx;
  const dy = t.y - m.sy;
  const reach = m.l1 + m.l2 - 0.5;
  const d = Math.min(reach, Math.max(Math.abs(m.l1 - m.l2) + 2, Math.hypot(dx, dy)));
  const dir = Math.atan2(dy, dx);
  const spread = Math.acos((m.l1 ** 2 + d ** 2 - m.l2 ** 2) / (2 * m.l1 * d));
  // Of the two solutions, keep the elbow low and away from the body.
  const elbow = [dir + spread, dir - spread]
    .map((a) => ({ x: Math.cos(a) * m.l1, y: Math.sin(a) * m.l1 }))
    .sort((p, q) => q.y + q.x * 0.6 - (p.y + p.x * 0.6))[0];
  const wx = Math.cos(dir) * d - elbow.x;
  const wy = Math.sin(dir) * d - elbow.y;
  const a1 = Math.atan2(-elbow.x, elbow.y) * DEG;
  const a2 = Math.atan2(-wx, wy) * DEG;
  return [a1, norm(a2 - a1), norm(t.h - a2)];
}
