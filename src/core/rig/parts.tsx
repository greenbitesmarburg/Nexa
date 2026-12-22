import React, { type ReactNode } from "react";
import type { Artwork, Ctx, Effect, EyeShape, HandShape, MouthShape, Pose, Prop } from "./types";

/** Blends two #rrggbb colours; shading is derived from the palette rather than hard-coded. */
export function mix(a: string, b: string, t: number): string {
  const ch = (h: string, i: number) => parseInt(h.slice(1 + i * 2, 3 + i * 2), 16);
  return "#" + [0, 1, 2].map((i) => Math.round(ch(a, i) + (ch(b, i) - ch(a, i)) * t).toString(16).padStart(2, "0")).join("");
}
export const lighten = (c: string, t: number) => mix(c, "#ffffff", t);
export const darken = (c: string, t: number) => mix(c, "#1a1030", t);

/** Vertical (default) or angled gradient. */
export function Grad({ id, stops, a = [0, 0, 0, 1] }: { id: string; stops: string[]; a?: number[] }) {
  return (
    <linearGradient id={id} x1={a[0]} y1={a[1]} x2={a[2]} y2={a[3]}>
      {stops.map((s, i) => <stop key={i} offset={i / (stops.length - 1)} stopColor={s} />)}
    </linearGradient>
  );
}
export function Radial({ id, stops, c = [0.38, 0.3, 0.8] }: { id: string; stops: [number, string, number?][]; c?: number[] }) {
  return (
    <radialGradient id={id} cx={c[0]} cy={c[1]} r={c[2]}>
      {stops.map(([o, s, a], i) => <stop key={i} offset={o} stopColor={s} stopOpacity={a ?? 1} />)}
    </radialGradient>
  );
}

/** A posed joint: rotates/moves about its own origin and eases to the next pose. */
export function Joint({ x = 0, y = 0, tx = 0, ty = 0, r, className = "", children }: {
  x?: number; y?: number; tx?: number; ty?: number; r: number; className?: string; children: ReactNode;
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className={`nx-j ${className}`} style={{ transform: `translate(${tx}px, ${ty}px) rotate(${r.toFixed(1)}deg)` }}>
        {children}
      </g>
    </g>
  );
}

/** Tapered limb pointing down from (0,0). */
export const limb = (len: number, w1: number, w2: number) =>
  `M${-w1} 0A${w1} ${w1} 0 0 1 ${w1} 0L${w2} ${len}A${w2} ${w2} 0 0 1 ${-w2} ${len}Z`;

/** Hand with the wrist at (0,0) and fingers towards +y. */
export function Hand({ shape, fill, line, s = 1, fingers = 4 }: {
  shape: HandShape; fill: string; line: string; s?: number; fingers?: 3 | 4;
}) {
  const w = fingers === 4 ? 4.7 : 5.8;
  const xs = fingers === 4 ? [-5.6, -1.9, 1.9, 5.6] : [-5, 0, 5];
  const st = { strokeLinecap: "round" as const, fill: "none" };
  const seams = xs.slice(1).map((x, i) => (x + xs[i]) / 2);
  return (
    <g transform={`scale(${s})`}>
      {shape === "open" && (
        <>
          <path d="M5.4 5.5Q11 7 12.6 12.5" stroke={fill} strokeWidth={w + 0.3} {...st} />
          <path d="M-5.2-2H5.2Q8.6 4 7.9 12Q0 15.5-7.9 12Q-8.6 4-5.2-2Z" fill={fill} />
          {xs.map((x, i) => {
            const tip = 20.5 - Math.abs(x) * 0.42 + (x < 0 ? 0 : 0.8);
            return <path key={i} d={`M${x} 10L${x * 1.42} ${tip}`} stroke={fill} strokeWidth={w} {...st} />;
          })}
          {seams.map((x, i) => <path key={i} d={`M${x} 10.5L${x * 1.2} 15`} stroke={line} strokeWidth="0.9" {...st} />)}
          <path d="M4.8 4Q1.6 6.4 2.4 10" stroke={line} strokeWidth="0.9" opacity="0.7" {...st} />
        </>
      )}
      {shape === "relax" && (
        <>
          <path d="M-5.2-2H5.2Q8.8 3 8 10.5Q7 18 0.5 18Q-6.6 18-7.6 10.5Q-8.4 3-5.2-2Z" fill={fill} />
          {seams.map((x, i) => <path key={i} d={`M${x * 1.05} 11.5V16.4`} stroke={line} strokeWidth="0.9" {...st} />)}
          <path d="M-6 3.5Q-9.6 7-7.6 11.6" stroke={fill} strokeWidth={w} {...st} />
          <path d="M-5 5Q-7 8.4-5 12" stroke={line} strokeWidth="0.9" {...st} />
        </>
      )}
      {shape === "point" && (
        <>
          <path d="M-4.4 8V22.5" stroke={fill} strokeWidth={w + 0.2} {...st} />
          <path d="M-5.2-2H5.2Q8.8 3 8.2 9Q7.2 14.6 0.6 14.6Q-6.8 14.6-7.4 9Q-8.4 3-5.2-2Z" fill={fill} />
          <path d="M-1.8 9.5V14M1.8 9.8V14M5 9V12.6" stroke={line} strokeWidth="0.9" {...st} />
          <path d="M-4.5 5.5Q0 5.4 1.6 8.6" stroke={line} strokeWidth="0.9" {...st} />
        </>
      )}
      {shape === "thumb" && (
        <>
          {/* Fist seen from the side; the thumb is the part that reaches past it. */}
          <path d="M-3.6 7L-4.6 21.5" stroke={fill} strokeWidth={w + 1.2} {...st} />
          <path d="M-5.6-1.5Q0-3.4 6.4-1Q10.4 2 9.6 8Q8.6 13.8 2 14Q-6.6 14-7.4 9Q-8.2 3-5.6-1.5Z" fill={fill} />
          <path d="M0.6 2.4H8.6M0.6 6H9.2M0.6 9.6H8.4" stroke={line} strokeWidth="0.9" {...st} />
        </>
      )}
    </g>
  );
}

/** [half width, corner y, upper control y, lower control y] */
const MOUTHS: Record<MouthShape, [number, number, number, number]> = {
  smile: [9.5, -1.5, 4.6, 5],
  grin: [11, -3, 0.5, 13.5],
  laugh: [12, -4.5, -2.5, 18],
  talk: [8.5, -1, -3, 11.5],
  flat: [6.5, 1, 0.4, 1],
  soft: [7.5, -0.4, 3.2, 3.8],
  sad: [6, 2.4, -0.8, -0.2],
  skew: [7, 1.6, -0.6, 0.2],
  oh: [4.4, 1, -5.4, 7.4],
};

/** Every shape shares one path structure, so browsers that animate `d` morph and the rest just switch. */
export function Mouth({ shape, y, x = 0, line = "#7a2f35", s = 1, teeth = true }: {
  shape: MouthShape; y: number; x?: number; line?: string; s?: number; teeth?: boolean;
}) {
  const [w, c, u, l] = MOUTHS[shape];
  const k = w * 0.55;
  const curve = (ww: number, kk: number, to: number) => `C${-kk} ${to} ${kk} ${to} ${ww} ${c}`;
  const open = l - u > 3;
  const inner = w * 0.84;
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${shape === "skew" ? -9 : 0})`}>
      <g className={`nx-mouth${shape === "talk" ? " nx-mouth--talk" : ""}`}>
        <path className="nx-morph" d={`M${-w} ${c}${curve(w, k, u)}C${k} ${l} ${-k} ${l} ${-w} ${c}Z`} fill={open ? "#5c1f2b" : line} stroke={line} strokeWidth={open ? 1.4 : 2.3} strokeLinejoin="round" strokeLinecap="round" />
        {open && <path d={`M${-w * 0.5} ${c + (l - c) * 0.6}Q0 ${c + (l - c) * 0.34} ${w * 0.5} ${c + (l - c) * 0.6}Q0 ${c + (l - c) * 0.88} ${-w * 0.5} ${c + (l - c) * 0.6}Z`} fill="#e4717a" />}
        {open && teeth && shape !== "oh" && (
          <path d={`M${-inner} ${c + 0.6}C${-k} ${u + 0.7} ${k} ${u + 0.7} ${inner} ${c + 0.6}C${k} ${u + 5.4} ${-k} ${u + 5.4} ${-inner} ${c + 0.6}Z`} fill="#fff" />
        )}
      </g>
    </g>
  );
}

export interface EyeStyle {
  rx: number;
  ry: number;
  iris: string;
  lid: string;
  line?: string;
  lashes?: boolean;
  /** Iris radius; large for creatures. */
  ir?: number;
}

/** One eye. `side` is -1 for screen-left, 1 for screen-right. */
export function Eye({ c, x, y, side, e }: { c: Ctx; x: number; y: number; side: 1 | -1; e: EyeStyle }) {
  const f = c.pose.face;
  const shape: EyeShape = f.eyes === "wink" ? (side === 1 ? "happy" : "open") : f.eyes;
  const line = e.line ?? "#2a1c22";
  const { rx, ry } = e;
  const ir = e.ir ?? rx * 0.72;
  const clip = `eye${side}`;
  const top = -ry + f.lid * ry * 1.9;
  if (shape !== "open") {
    const dir = shape === "happy" ? -1 : 1;
    return (
      <g transform={`translate(${x} ${y + 1})`}>
        <path d={`M${-rx} ${-dir * 2.6}Q0 ${dir * ry * 0.85} ${rx} ${-dir * 2.6}`} fill="none" stroke={line} strokeWidth="2.8" strokeLinecap="round" />
        {e.lashes && <path d={`M${side * rx} ${-dir * 2.6}l${side * 3.4} ${dir === 1 ? 1.4 : -1.6}`} stroke={line} strokeWidth="2" strokeLinecap="round" />}
      </g>
    );
  }
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="nx-blink">
        <clipPath id={c.id(clip)}><ellipse rx={rx} ry={ry} /></clipPath>
        <g clipPath={c.url(clip)}>
          <ellipse rx={rx} ry={ry} fill="#fff" />
          <ellipse rx={rx} ry={ry * 0.5} cy={-ry * 0.8} fill="#8b93b5" opacity="0.28" />
          <g className="nx-j nx-gaze" style={{ transform: `translate(calc(${f.gaze[0]}px + var(--nx-gx, 0) * 1px), calc(${f.gaze[1]}px + var(--nx-gy, 0) * 1px))` }}>
            <circle r={ir} fill={e.iris} />
            <circle r={ir} cy={ir * 0.35} fill={lighten(e.iris, 0.35)} opacity="0.55" transform="scale(.72)" />
            <circle r={ir * 0.55} fill="#150d14" />
            <circle cx={-ir * 0.34} cy={-ir * 0.42} r={ir * 0.32} fill="#fff" />
            <circle cx={ir * 0.38} cy={ir * 0.4} r={ir * 0.15} fill="#fff" opacity="0.8" />
          </g>
          <g className="nx-j" style={{ transform: `translate(0px, ${(f.lid * ry * 1.9).toFixed(1)}px)` }}>
            <path d={`M${-rx - 3} ${-ry * 3}H${rx + 3}V${-ry * 0.45}Q0 ${-ry * 1.55} ${-rx - 3} ${-ry * 0.45}Z`} fill={e.lid} />
          </g>
        </g>
        <path d={`M${-rx - 0.4} ${top * 0.42}Q0 ${top * 1.6 + (f.lid > 0.15 ? 2 : 0)} ${rx + 0.4} ${top * 0.42}`} fill="none" stroke={line} strokeWidth="2.5" strokeLinecap="round" />
        {e.lashes && <path d={`M${side * rx} ${top * 0.42}q${side * 2.4}-.4 ${side * 4}-3.4`} fill="none" stroke={line} strokeWidth="2.1" strokeLinecap="round" />}
      </g>
    </g>
  );
}

/** Eyebrow: a tapered stroke whose inner end rises with positive rotation. */
export function Brow({ c, x, y, side, color, w = 9, h = 3 }: {
  c: Ctx; x: number; y: number; side: 1 | -1; color: string; w?: number; h?: number;
}) {
  const [dy, r] = side === 1 ? c.pose.face.browR : c.pose.face.browL;
  return (
    <Joint x={x} y={y} ty={dy} r={side * (r + 5)}>
      <path d={`M${-side * w} 1.4Q${-side * w * 0.2} ${-h - 1.6} ${side * w} 0.8Q${-side * w * 0.1} ${-h * 0.2} ${-side * w} ${1.4 + h * 0.75}Z`} fill={color} stroke={color} strokeWidth="1" strokeLinejoin="round" />
    </Joint>
  );
}

const CONFETTI: [number, number, string, number][] = [
  [-78, 40, "#ff6f91", 0], [-60, 12, "#ffc93c", 1], [-34, -4, "#5fd4ff", 2], [0, -10, "#8f6bff", 0],
  [32, -4, "#3fcf8e", 1], [60, 10, "#ff9f43", 2], [80, 42, "#5fd4ff", 1], [-92, 78, "#3fcf8e", 2], [94, 80, "#ff6f91", 0],
];

/** Overlay cues, positioned around the head from the skeleton's measurements. */
export function Effects({ fx, hw, ear, sx, sy, color, cue = {}, maxX }: { cue?: Artwork["cue"]; maxX?: number; fx?: Effect; hw: number; ear: number; sx: number; sy: number; color: string }) {
  if (!fx) return null;
  const side = cue.side ?? 1;
  // In a round avatar the corners are cut off, so cues move in over the hair.
  const x = Math.min(hw + 19 + (cue.dx ?? 0), maxX ?? Infinity);
  const y = ear - 38 + (cue.dy ?? 0) + (maxX ? 5 : 0);
  switch (fx) {
    case "dots":
      return (
        <g transform={`translate(${side === 1 ? x - (maxX ? 14 : 4) : -x - (maxX ? 11 : 25)} ${y + 2}) scale(.86)`} className="nx-fx nx-fx--dots">
          <circle r="3" cx={side === 1 ? -3 : 31} cy="11" fill="#fff" stroke={color} strokeWidth="1.6" />
          <path d="M4-14H24A9 9 0 0 1 24 4H4A9 9 0 0 1 4-14Z" fill="#fff" stroke={color} strokeWidth="1.8" />
          {[5, 14, 23].map((cx) => <circle key={cx} className="nx-dot" cx={cx} cy="-5" r="2.5" fill={color} />)}
        </g>
      );
    case "question":
      return (
        <g transform={`translate(${side * (x + 5)} ${y - 4})`} className="nx-fx nx-fx--bob">
          <circle r="13" fill="#fff" stroke={color} strokeWidth="1.8" />
          <path d="M-4-3.6Q-3.8-7.6 0.2-7.6Q4.4-7.4 4.2-3.6Q4-1.2 1.6 0Q0.2 0.8 0.2 2.8" fill="none" stroke={color} strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="0.2" cy="7" r="1.8" fill={color} />
        </g>
      );
    case "check":
      return (
        <g transform={`translate(${-x - 2} ${y + 4})`} className="nx-fx nx-fx--pop">
          <g className="nx-pop">
            <circle r="14" fill="#25b26b" stroke="#fff" strokeWidth="2.4" />
            <path d="M-6 0.4L-1.6 5L6.4-4.4" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>
      );
    case "heart":
      return (
        <g transform={`translate(${side === 1 ? x + 3 : -x - (maxX ? 1 : 10)} ${y - 2})`} className="nx-fx nx-fx--bob">
          <path d="M0 9C-14-1-10-11-4.6-11Q-1-11 0-7Q1-11 4.6-11C10-11 14-1 0 9Z" fill="#ff6b81" stroke="#fff" strokeWidth="1.8" />
        </g>
      );
    case "sparkles":
      return (
        <g className="nx-fx">
          {[[-x, y + 8, 1], [x + 2, y + 2, 1.25], [x + 14, y + 30, 0.7], [-x - 12, y + 34, 0.7]].map(([cx, cy, k], i) => (
            <g key={i} transform={`translate(${cx} ${cy}) scale(${k})`}>
              <path className={`nx-twinkle nx-d${i % 3}`} d="M0-9Q1.4-1.4 9 0Q1.4 1.4 0 9Q-1.4 1.4-9 0Q-1.4-1.4 0-9Z" fill="#ffc53d" stroke="#fff" strokeWidth="1" />
            </g>
          ))}
        </g>
      );
    case "soundwave":
      return (
        <g transform={`translate(${side * (x + 6)} ${ear - 6}) scale(${side} 1)`} className="nx-fx" fill="none" stroke={color} strokeWidth="2.6" strokeLinecap="round">
          <path className="nx-wave nx-d0" d="M0-7Q5 0 0 7" />
          <path className="nx-wave nx-d1" d="M7-12Q15 0 7 12" />
        </g>
      );
    case "spinner":
      return (
        <g transform={`translate(${sx + 38} ${sy - 8})`} className="nx-fx">
          <circle r="13" fill="#fff" opacity="0.92" />
          <circle r="13" fill="none" stroke={color} strokeWidth="3.4" opacity="0.2" />
          <g className="nx-spin"><path d="M0-13A13 13 0 0 1 13 0" fill="none" stroke={color} strokeWidth="3.8" strokeLinecap="round" /></g>
        </g>
      );
    case "confetti":
      return (
        <g className="nx-fx">
          {CONFETTI.map(([cx, cy, col, k], i) => (
            <g key={i} transform={`translate(${cx} ${cy + 18}) rotate(${i * 37})`}>
              <g className={`nx-confetti nx-d${k}`}>
                {i % 3 === 0 ? <circle r="3.6" fill={col} /> : i % 3 === 1 ? <rect x="-3" y="-4.6" width="6" height="9.2" rx="1.4" fill={col} /> : <path d="M-5 3Q-2-5 1 0T6-2" fill="none" stroke={col} strokeWidth="2.8" strokeLinecap="round" />}
              </g>
            </g>
          ))}
        </g>
      );
  }
}

/** Things held in the acting hand. Drawn in hand space, so it moves with the arm. */
export function HeldProp({ prop }: { prop?: Prop }) {
  if (prop !== "magnifier") return null;
  return (
    <g transform="translate(-1 10)">
      <path d="M0-14V12" stroke="#3a3f52" strokeWidth="5.4" strokeLinecap="round" />
      <circle cy="26" r="14" fill="#d9f1ff" opacity="0.35" />
      <circle cy="26" r="14" fill="none" stroke="#3a3f52" strokeWidth="4" />
      <path d="M8.6 27A8.6 8.6 0 0 1 2 34.4" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" fill="none" />
    </g>
  );
}

/** Product card presented above the open palm. */
export function ProductCard({ sx, sy, color }: { sx: number; sy: number; color: string }) {
  return (
    <g transform={`translate(${sx + 45} ${sy - 32})`} className="nx-fx nx-fx--bob">
      <rect x="-17" y="-22" width="34" height="44" rx="6" fill="#fff" stroke={mix(color, "#ffffff", 0.45)} strokeWidth="1.6" />
      <rect x="-12.5" y="-17.5" width="25" height="20" rx="3.6" fill={mix(color, "#ffffff", 0.78)} />
      <path d="M-5.6-9.6H5.6L6.8-.4H-6.8ZM-3-9.6V-11A3 3 0 0 1 3-11V-9.6" fill={color} stroke={color} strokeWidth="1.2" strokeLinejoin="round" fillRule="evenodd" />
      <rect x="-12.5" y="6.4" width="17" height="3" rx="1.5" fill={mix(color, "#ffffff", 0.35)} />
      <path d="M-9.4 12.4l1.3 2.6 2.9.4-2.1 2 .5 2.9-2.6-1.4-2.6 1.4.5-2.9-2.1-2 2.9-.4zM.4 12.4l1.3 2.6 2.9.4-2.1 2 .5 2.9-2.6-1.4-2.6 1.4.5-2.9-2.1-2 2.9-.4z" fill="#ffb52e" />
    </g>
  );
}

export type { Pose };
