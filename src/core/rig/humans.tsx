import React, { type ReactNode } from "react";
import type { Artwork, Ctx, HandShape, Metrics } from "./types";
import { Brow, Eye, Grad, Hand, Mouth, Radial, darken, lighten, limb, mix, type EyeStyle } from "./parts";

const HUMAN: Metrics = { sx: 33, sy: 142, l1: 35, l2: 33, hw: 37, ear: 79, chin: 117, neck: 118 };
const BUST: [number, number, number] = [-78, 2, 156];
const LINE = "#2a1c22";

/** Gradients every person needs. Light comes from the upper left throughout. */
function humanDefs(c: Ctx, hair: string, top: string, extra?: ReactNode) {
  const skin = c.p.skin!;
  return (
    <>
      <Grad id={c.id("skin")} a={[0.1, 0, 0.9, 1]} stops={[lighten(skin, 0.16), skin, mix(skin, "#b4523f", 0.2)]} />
      <Grad id={c.id("hair")} a={[0.15, 0, 0.8, 1]} stops={[lighten(hair, 0.22), hair, darken(hair, 0.32)]} />
      <Grad id={c.id("top")} a={[0.1, 0, 0.85, 1]} stops={[lighten(top, 0.14), top, darken(top, 0.22)]} />
      <Grad id={c.id("sleeve")} a={[0, 0, 1, 0.2]} stops={[darken(top, 0.1), top, lighten(top, 0.1)]} />
      <Radial id={c.id("blush")} c={[0.5, 0.5, 0.5]} stops={[[0, "#ef5f5f", 0.42], [1, "#ef5f5f", 0]]} />
      {extra}
    </>
  );
}
const skinLine = (c: Ctx) => mix(c.p.skin!, "#8a3327", 0.42);

/** Neck, head shape, ears, cheeks and nose; the caller adds eyes and hair. */
function Skull({ c, face, blush = 1, ears = true }: { c: Ctx; face: string; blush?: number; ears?: boolean }) {
  const line = skinLine(c);
  return (
    <>
      {ears && [-1, 1].map((s) => (
        <g key={s} transform={`translate(${s * 36} 81) scale(${s} 1)`}>
          <path d="M-3-8Q6-12 7.4-3Q7.6 5 0 9Q-3 9-4 6Z" fill={c.url("skin")} />
          <path d="M0-4.6Q4.4-5.4 3.8-0.6Q3.4 2.6 0.6 4" fill="none" stroke={line} strokeWidth="1.3" strokeLinecap="round" opacity="0.6" />
        </g>
      ))}
      <path d={face} fill={c.url("skin")} />
      {[-1, 1].map((s) => <ellipse key={s} cx={s * 22} cy="93" rx="9.5" ry="7" fill={c.url("blush")} opacity={blush} />)}
      <path d="M1.4 83.5Q5.6 90.4 1.6 91.4Q-0.8 91.9-2.4 90.8" fill="none" stroke={line} strokeWidth="1.9" strokeLinecap="round" />
    </>
  );
}

const FACE_SOFT = "M-35.5 66C-37 34 37 34 35.5 66C36 84 32 98 20 108.5C10 118 -10 118 -20 108.5C-32 98 -36 84 -35.5 66Z";
const FACE_STRONG = "M-35.5 66C-37 32 37 32 35.5 66C36 84 34.5 99 23.5 109C13 118.5 -13 118.5 -23.5 109C-34.5 99 -36 84 -35.5 66Z";

function Neck({ c, w = 10.5 }: { c: Ctx; w?: number }) {
  return (
    <>
      <path d={`M${-w} 104V126Q0 138 ${w} 126V104Z`} fill={mix(c.p.skin!, "#a8483a", 0.14)} />
      <path d={`M${-w} 114Q0 125 ${w} 114V119.5Q0 130 ${-w} 119.5Z`} fill="#7c2c2a" opacity="0.22" />
    </>
  );
}

function Eyes({ c, e, y = 78, gap = 15.4 }: { c: Ctx; e: Omit<EyeStyle, "lid">; y?: number; gap?: number }) {
  const style = { ...e, lid: mix(c.p.skin!, "#a8483a", 0.12) };
  return (<><Eye c={c} x={-gap} y={y} side={-1} e={style} /><Eye c={c} x={gap} y={y} side={1} e={style} /></>);
}

function Trousers({ c, color, shoes, w = 29 }: { c: Ctx; color: string; shoes: ReactNode; w?: number }) {
  return (
    <>
      {shoes}
      <path d={`M${-w} 196L${-w + 2.6} 277H-6.6L-1 220H1L6.6 277H${w - 2.6}L${w} 196Z`} fill={color} />
      <path d={`M3 220L8 277H${w - 2.6}L${w} 196H12Z`} fill="#0b0f24" opacity="0.14" />
      <path d="M0 206V221" stroke="#0b0f24" strokeWidth="1.2" opacity="0.35" />
    </>
  );
}
function Shoes({ color, sole, h = 11 }: { color: string; sole: string; h?: number }) {
  return (
    <>
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${s * 17} 276) scale(${s} 1)`}>
          <path d={`M-9-3H9Q17 1 18.4 ${h - 2}H-10.6Q-11 3-9-3Z`} fill={color} />
          <path d={`M-11 ${h - 3}H18.6Q19.4 ${h + 1.4} 16.6 ${h + 1.4}H-9.6Q-11.6 ${h + 1}-11 ${h - 3}Z`} fill={sole} />
        </g>
      ))}
    </>
  );
}

const skinHand = (c: Ctx, shape: HandShape, s = 0.94) => <Hand shape={shape} fill={mix(c.p.skin!, "#ffffff", 0.05)} line={skinLine(c)} s={s} />;

const TORSO = "M-13 124C-24 128-41 129-43 145C-43 164-34 176-32 206Q0 211 32 206C34 176 43 164 43 145C41 129 24 128 13 124Z";

/* ------------------------------------------------------------------ Alex */

const ALEX_HAIR = "#3a2a24";
export const alex: Artwork = {
  m: HUMAN,
  bust: BUST,
  backdrop: ["#eef3fa", "#c9d7ea"],
  tempo: { move: 460, ease: "cubic-bezier(.3,1.08,.5,1)", breathe: 4200 },
  poses: (m) => ({
    // Hands folded in front: composed and formal.
    idle: { R: { x: 5, y: m.sy + 45, h: 66, hand: "relax" }, L: { x: 5, y: m.sy + 49, h: 66, hand: "relax" } },
    greeting: { R: { x: m.sx + 23, y: m.sy - 20, h: -172, hand: "open" }, head: { r: 3 }, face: { mouth: "smile" } },
    celebrating: { L: { x: m.sx - 22, y: m.sy + 26, h: 150, hand: "relax" }, R: { x: m.sx + 20, y: m.sy - 40, h: 178, hand: "thumb" } },
  }),
  defs: (c) => humanDefs(c, c.p.hair ?? ALEX_HAIR, c.p.primary),
  legs: (c) => <Trousers c={c} color={darken(c.p.primary, 0.16)} shoes={<Shoes color="#4a2c20" sole="#26140f" />} />,
  torso: (c) => {
    const lapel = lighten(c.p.primary, 0.16);
    return (
      <>
        <path d={TORSO} fill={c.url("top")} />
        <path d="M-13 123L-15 130L0 180L15 130L13 123Z" fill="#fff" />
        <path d="M-13 123L-15 130L-9 150L0 134L9 150L15 130L13 123L0 136Z" fill="#dfe6f0" />
        <path d="M-4.4 136H4.4L3 143L6 168L0 177L-6 168L-3 143Z" fill={c.p.accent} />
        <path d="M-4.4 136H4.4L3 143H-3Z" fill={darken(c.p.accent, 0.22)} />
        <path d="M-5 158L5.4 151M-5.6 166L6 158.6" stroke="#fff" strokeWidth="1.3" opacity="0.5" />
        <Neck c={c} />
        <path d="M-13 121L-16 131L-7.4 141L0 134.5L-11 124Z" fill="#fff" />
        <path d="M13 121L16 131L7.4 141L0 134.5L11 124Z" fill="#f3f6fb" />
        <path d="M-15 125L-25 130L-29 146L-21 148L-24 153L0 184L-15.5 131Z" fill={lapel} />
        <path d="M15 125L25 130L29 146L21 148L24 153L0 184L15.5 131Z" fill={mix(lapel, c.p.primary, 0.35)} />
        <path d="M0 183V207" stroke="#0b0f24" strokeWidth="1.3" opacity="0.4" />
        <circle cx="4" cy="190" r="1.9" fill={c.p.accent} />
        <path d="M19 158L29 156L28.4 160.4L19.4 162Z" fill="#fff" />
      </>
    );
  },
  head: (c) => {
    const hair = c.p.hair ?? ALEX_HAIR;
    return (
      <>
        <path d="M-37 78C-46 44-34 16 0 16C34 16 46 44 37 78Z" fill={darken(hair, 0.3)} />
        <Skull c={c} face={FACE_STRONG} blush={0.5} />
        <path d="M-35 88C-33 100-29 106-22.5 110C-12 119 12 119 22.5 110C29 106 33 100 35 88C31 98 24 101 17 98.5C9 94.5-9 94.5-17 98.5C-24 101-31 98-35 88Z" fill={hair} opacity="0.13" />
        <Mouth shape={c.pose.face.mouth} y={103} line="#6d2c2a" />
        <Eyes c={c} e={{ rx: 7.6, ry: 8, iris: "#5a3b22", line: LINE }} />
        <Brow c={c} x={-15.6} y={63.5} side={-1} color={darken(hair, 0.15)} w={9.6} h={3.6} />
        <Brow c={c} x={15.6} y={63.5} side={1} color={darken(hair, 0.15)} w={9.6} h={3.6} />
        <g fill="#ffffff" fillOpacity="0.1" stroke="#20283c" strokeWidth="2.5">
          <rect x="-28.4" y="67.6" width="24.6" height="21.4" rx="8" />
          <rect x="3.8" y="67.6" width="24.6" height="21.4" rx="8" />
          <path d="M-3.8 75.4Q0 72.6 3.8 75.4M-28.4 74L-36 72M28.4 74L36 72" fill="none" strokeLinecap="round" />
        </g>
        <path d="M-37.6 78C-43 58-41 44-36 36C-34 20-12 7 12 11C34 14 44 34 40 56C39.6 66 38.6 72 37.4 78C35.8 70 35.4 62 33 55C31 48 28 44 25 41C10 46-10 46-22 38C-24 48-32 52-34 60C-35.6 66-36 72-37.6 78Z" fill={c.url("hair")} />
        <path d="M-22 38C-10 46 10 46 25 41C34 34 30 22 16 18C0 14-18 20-22 38Z" fill={lighten(hair, 0.06)} />
        <path d="M-15 35C-9 24 4 20 18 24M-6 39.5C2 31 12 28 24 32" fill="none" stroke={lighten(hair, 0.36)} strokeWidth="1.8" strokeLinecap="round" opacity="0.65" />
      </>
    );
  },
  upperArm: (c) => <path d={limb(HUMAN.l1, 11, 9.4)} fill={c.url("sleeve")} />,
  foreArm: (c) => (
    <>
      <path d="M-7.6 28H7.6V35H-7.6Z" fill="#fff" />
      <path d="M-9.4 0A9.4 9.4 0 0 1 9.4 0L8.4 30Q0 32.6-8.4 30Z" fill={c.url("sleeve")} />
      <path d="M-8.4 28.6Q0 31.4 8.4 28.6" fill="none" stroke="#0b0f24" strokeWidth="1" opacity="0.3" />
    </>
  ),
  hand: (c, s) => skinHand(c, s, 1),
};

/* ------------------------------------------------------------------ Emma */

const EMMA_HAIR = "#b4532a";
export const emma: Artwork = {
  m: { ...HUMAN, sx: 31 },
  cue: { side: -1 },
  bust: BUST,
  backdrop: ["#fff1ee", "#ffd0cf"],
  tempo: { move: 400, ease: "cubic-bezier(.3,1.4,.5,1)", breathe: 3400 },
  poses: (m) => ({
    // One hand on the hip, the other loose: open and approachable.
    idle: { L: { x: m.sx - 3, y: m.sy + 47, h: 60, hand: "relax" }, head: { r: 2 } },
    // She steadies her headset instead of cupping an ear.
    listening: { R: { x: m.hw + 7, y: m.ear + 20, h: 168, hand: "relax" } },
    // Lean away from the cue, which sits on her left because of the ponytail.
    uncertain: { head: { x: 2, r: 10 } },
    empathy: { head: { x: 2, r: 9 } },
  }),
  defs: (c) => humanDefs(c, c.p.hair ?? EMMA_HAIR, c.p.primary, <Grad id={c.id("denim")} stops={["#5b83bd", "#41659c"]} />),
  headBack: (c) => {
    const hair = c.p.hair ?? EMMA_HAIR;
    return (
      <g transform="translate(24 30)">
        <g className="nx-sway">
          <path d="M-6-8C16-26 44-14 46 16C48 44 34 58 40 80C22 78 12 62 14 42C15 26 8 18-6 12Z" fill={c.url("hair")} />
          <path d="M10-8C28-10 36 6 34 24C32 42 26 52 29 68" fill="none" stroke={lighten(hair, 0.34)} strokeWidth="2.4" strokeLinecap="round" opacity="0.6" />
          <path d="M4-2C18 2 24 14 22 30C21 44 20 52 24 62" fill="none" stroke={darken(hair, 0.35)} strokeWidth="1.8" strokeLinecap="round" opacity="0.45" />
        </g>
      </g>
    );
  },
  legs: (c) => <Trousers c={c} color={c.url("denim")} shoes={<Shoes color="#fff" sole={c.p.accent} />} w={28} />,
  torso: (c) => (
    <>
      <path d="M-12 124C-22 128-38 129-40 145C-40 164-31 176-30 204Q0 209 30 204C31 176 40 164 40 145C38 129 22 128 12 124Z" fill="#fff" />
      <Neck c={c} w={9.4} />
      <path d="M-13 124Q0 142 13 124" fill="none" stroke="#e8dfe4" strokeWidth="2.6" />
      <path d="M-14 124C-24 128-38 129-40 145C-40 164-32 176-31 208Q-20 211-10 209C-7 186-6 160-14 124Z" fill={c.url("top")} />
      <path d="M14 124C24 128 38 129 40 145C40 164 32 176 31 208Q20 211 10 209C7 186 6 160 14 124Z" fill={c.url("top")} />
      <path d="M-14 124C-6 160-7 186-10 209M14 124C6 160 7 186 10 209" fill="none" stroke={darken(c.p.primary, 0.24)} strokeWidth="1.6" />
      <path d="M-27 186H-15M15 186H27" stroke={darken(c.p.primary, 0.26)} strokeWidth="1.6" strokeLinecap="round" />
      <rect x="15" y="154" width="13" height="8" rx="2.4" fill="#fff" />
      <path d="M17.6 157H25.4M17.6 159.6H22.6" stroke={c.p.primary} strokeWidth="1.2" strokeLinecap="round" />
    </>
  ),
  head: (c) => {
    const hair = c.p.hair ?? EMMA_HAIR;
    return (
      <>
        <path d="M-38 84C-46 44-34 17 0 17C34 17 46 44 38 84Z" fill={darken(hair, 0.28)} />
        <Skull c={c} face={FACE_SOFT} blush={1.2} />
        <g fill={mix(c.p.skin!, "#a4482a", 0.45)} opacity="0.75">
          {[[-24, 88], [-19.6, 90.4], [-15.6, 87.6], [24, 88], [19.6, 90.4], [15.6, 87.6]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="0.95" />)}
        </g>
        <Mouth shape={c.pose.face.mouth} y={102} line="#a63a44" />
        <Eyes c={c} e={{ rx: 8.4, ry: 9.4, iris: "#3f8f6b", line: LINE, lashes: true }} />
        <Brow c={c} x={-15.4} y={62} side={-1} color={darken(hair, 0.22)} w={8.6} h={2.4} />
        <Brow c={c} x={15.4} y={62} side={1} color={darken(hair, 0.22)} w={8.6} h={2.4} />
        <path d="M-38 86C-45 60-42 36-28 24C-12 9 18 8 32 25C43 38 44 62 38 86C36 74 36 62 31 53C22 48 8 42-4 30C-12 42-26 48-31 54C-36 64-35 76-38 86Z" fill={c.url("hair")} />
        <path d="M-4 30C-14 40-26 46-31 54M-4 30C8 42 22 48 31 53" fill="none" stroke={darken(hair, 0.35)} strokeWidth="1.4" opacity="0.5" />
        <path d="M-32 44C-28 32-20 24-10 20M12 21C22 25 30 34 33 44" fill="none" stroke={lighten(hair, 0.42)} strokeWidth="2.4" strokeLinecap="round" opacity="0.6" />
        {/* Headset: the cue for customer service. */}
        <path d="M-40 76C-44 26-22 11 0 11C22 11 44 26 40 76" fill="none" stroke="#333a4d" strokeWidth="4.6" strokeLinecap="round" />
        <path d="M-35 40C-28 22-14 14 2 13.6" fill="none" stroke="#7b859e" strokeWidth="1.5" strokeLinecap="round" />
        {[-1, 1].map((s) => (
          <g key={s} transform={`translate(${s * 39.5} 81)`}>
            <rect x="-6.4" y="-11.5" width="12.8" height="23" rx="6.2" fill="#333a4d" />
            <rect x="-3.4" y="-8" width="6.8" height="16" rx="3.4" fill={c.p.primary} />
          </g>
        ))}
        <path d="M-39 92C-37 106-28 112-16 110.6" fill="none" stroke="#333a4d" strokeWidth="2.6" strokeLinecap="round" />
        <rect x="-19.4" y="107" width="9.6" height="6.4" rx="3.2" fill="#333a4d" transform="rotate(-6 -14 110)" />
      </>
    );
  },
  upperArm: (c) => <path d={limb(HUMAN.l1, 10, 8.4)} fill={c.url("sleeve")} />,
  foreArm: (c) => (
    <>
      <path d="M-8.4 0A8.4 8.4 0 0 1 8.4 0L7.4 32Q0 34.6-7.4 32Z" fill={c.url("sleeve")} />
      <path d="M-7.7 26.6Q0 29.4 7.7 26.6L7.3 33Q0 35.6-7.3 33Z" fill={darken(c.p.primary, 0.14)} />
    </>
  ),
  hand: (c, s) => skinHand(c, s),
};

/* ---------------------------------------------------------------- Sophia */

const SOPHIA_HAIR = "#231a20";
export const sophia: Artwork = {
  m: { ...HUMAN, sx: 28, hw: 36 },
  bust: [-83, -10, 166],
  full: [-162, -28, 324],
  backdrop: ["#faf5ea", "#e2d1b0"],
  cue: { dy: 6 },
  // Slow and unhurried, with no overshoot.
  tempo: { move: 620, ease: "cubic-bezier(.4,0,.2,1)", breathe: 4600 },
  poses: (m) => ({
    idle: {
      L: { x: 4, y: m.sy + 37, h: 74, hand: "relax" }, R: { x: m.sx + 17, y: m.sy + 60, h: -22, hand: "relax" },
      head: { r: -3 }, face: { lid: 0.24 },
    },
    greeting: { R: { x: m.sx + 24, y: m.sy - 24, h: -170, hand: "open" }, head: { r: -4 }, face: { mouth: "smile", lid: 0.16 } },
    speaking: { face: { lid: 0.18 } },
    celebrating: { face: { mouth: "grin" } },
  }),
  defs: (c) => humanDefs(c, c.p.hair ?? SOPHIA_HAIR, c.p.primary, (
    <Grad id={c.id("gold")} a={[0, 0, 1, 1]} stops={[lighten(c.p.accent, 0.45), c.p.accent, darken(c.p.accent, 0.25)]} />
  )),
  legs: (c) => {
    const skin = mix(c.p.skin!, "#a8483a", 0.12);
    return (
      <>
        {[-1, 1].map((s) => (
          <g key={s} transform={`translate(${s * 10} 0) scale(${s} 1)`}>
            <path d="M-6.6 240L-4 277H4.6L7 240Z" fill={skin} />
            <path d="M-5.4 272Q0 276 5.6 271Q10 280 17 284.5Q17.6 287 14.6 287H7Q1 283-2.4 281L-3.2 287H-5.6Z" fill="#1b161d" />
          </g>
        ))}
        <path d="M-25 184C-34 206-42 236-45 259Q-22 268 0 263Q24 268 45 259C42 236 34 206 25 184Z" fill={c.url("top")} />
        <path d="M6 190C16 212 20 240 17 264.5Q32 264 45 259C42 236 34 206 25 184Z" fill="#000" opacity="0.2" />
        <path d="M6 190C16 212 20 240 17 264.5" fill="none" stroke={lighten(c.p.primary, 0.3)} strokeWidth="1.5" opacity="0.7" />
        <path d="M-17 204C-23 224-27 242-28 257M-5 206C-8 226-9 244-9 258" fill="none" stroke={lighten(c.p.primary, 0.25)} strokeWidth="1.5" strokeLinecap="round" opacity="0.4" />
      </>
    );
  },
  torso: (c) => (
    <>
      <path d="M-11 122C-20 128-34 129-37 143C-36 160-25 170-24 188Q0 193 24 188C25 170 36 160 37 143C34 129 20 128 11 122Z" fill={c.url("top")} />
      <path d="M-15 124L2 166L15 124L9 118H-9Z" fill={mix(c.p.skin!, "#ffffff", 0.06)} />
      <Neck c={c} w={9} />
      <path d="M-17 124L4 172L25 186L-6 187Z" fill={lighten(c.p.primary, 0.07)} />
      <path d="M-17 124L3 170M17 124L3 164" fill="none" stroke={lighten(c.p.primary, 0.3)} strokeWidth="1.8" strokeLinecap="round" />
      <path d="M-11 126Q0 146 11 126" fill="none" stroke={c.url("gold")} strokeWidth="1.8" />
      <path d="M0 134.6L3.4 139.6L0 145L-3.4 139.6Z" fill={c.url("gold")} />
      <path d="M-24.4 182Q0 188 24.4 182L25.4 189.6Q0 195.6-25.4 189.6Z" fill={c.url("gold")} />
    </>
  ),
  head: (c) => {
    const hair = c.p.hair ?? SOPHIA_HAIR;
    return (
      <>
        <circle cx="1" cy="8" r="16.5" fill={c.url("hair")} />
        <path d="M-10 4C-6-6 8-8 14 2M-12 12C-4 2 8 2 15 10" fill="none" stroke={lighten(hair, 0.38)} strokeWidth="1.8" strokeLinecap="round" opacity="0.6" />
        <path d="M-12 20Q1 26 14 20" fill="none" stroke={c.url("gold")} strokeWidth="4" strokeLinecap="round" />
        <path d="M-37 80C-44 42-32 18 0 18C32 18 44 42 37 80Z" fill={hair} />
        <Skull c={c} face="M-34.5 66C-36 34 36 34 34.5 66C35 83 31 96 18.5 108.5C9 118.6-9 118.6-18.5 108.5C-31 96-35 83-34.5 66Z" blush={0.8} />
        <Mouth shape={c.pose.face.mouth} y={102.5} line="#8c2440" s={0.96} />
        <Eyes c={c} e={{ rx: 8.4, ry: 8.4, iris: "#6b4423", line: "#170f14", lashes: true }} />
        <Brow c={c} x={-15.4} y={62.5} side={-1} color={hair} w={9.4} h={2.6} />
        <Brow c={c} x={15.4} y={62.5} side={1} color={hair} w={9.4} h={2.6} />
        <path d="M0 30C-14 34-31 46-33.6 64C-34.6 72-36 78-38 82C-46 50-34 17 0 17C34 17 46 50 38 82C36 78 34.6 72 33.6 64C31 46 14 34 0 30Z" fill={c.url("hair")} />
        <path d="M0 18V30" stroke={darken(hair, 0.5)} strokeWidth="1.2" />
        <path d="M-7 24C-22 28-34 42-36 58M7 24C22 28 34 42 36 58" fill="none" stroke={lighten(hair, 0.4)} strokeWidth="1.8" strokeLinecap="round" opacity="0.5" />
        {[-1, 1].map((s) => (
          <g key={s} transform={`translate(${s * 39} 91)`}>
            <circle r="2.2" fill={c.url("gold")} />
            <path d="M0 3L4 11Q0 17-4 11Z" fill={c.url("gold")} />
          </g>
        ))}
      </>
    );
  },
  upperArm: (c) => <path d={limb(HUMAN.l1, 9.4, 7.6)} fill={c.url("sleeve")} />,
  foreArm: (c) => (
    <>
      <path d="M-6 8L-5 34H5L6 8Z" fill={mix(c.p.skin!, "#ffffff", 0.03)} />
      <path d="M-7.6 0A7.6 7.6 0 0 1 7.6 0L8 15Q0 17.6-8 15Z" fill={c.url("sleeve")} />
      <path d="M-5.6 28.4Q0 30.6 5.6 28.4" fill="none" stroke={c.url("gold")} strokeWidth="2.8" strokeLinecap="round" />
    </>
  ),
  hand: (c, s) => skinHand(c, s, 0.88),
};

/* ------------------------------------------------------------------- Leo */

const LEO_HAIR = "#2c1a14";
export const leo: Artwork = {
  m: { ...HUMAN, sx: 38, l1: 34, l2: 32, hw: 38 },
  bust: [-80, 0, 160],
  backdrop: ["#fff3e2", "#ffcf9e"],
  cue: { dx: 8 },
  // Quick, with a big overshoot.
  tempo: { move: 330, ease: "cubic-bezier(.3,1.75,.5,1)", breathe: 2800 },
  poses: (m) => ({
    // Both fists on the hips.
    idle: { R: { x: m.sx - 5, y: m.sy + 48, h: 52, hand: "relax" }, L: { x: m.sx - 5, y: m.sy + 48, h: 52, hand: "relax" }, face: { mouth: "grin" } },
    greeting: { R: { x: m.sx + 34, y: m.sy - 44, h: -166, hand: "open" }, head: { r: 7 }, face: { mouth: "laugh" } },
    gesture: { R: { x: m.sx + 46, y: m.sy - 22, h: -115, hand: "point" }, face: { mouth: "laugh" } },
    happy: { face: { mouth: "laugh" } },
  }),
  defs: (c) => humanDefs(c, c.p.hair ?? LEO_HAIR, "#fbf7f1", (
    <Grad id={c.id("apron")} a={[0.1, 0, 0.8, 1]} stops={[lighten(c.p.primary, 0.16), c.p.primary, darken(c.p.primary, 0.18)]} />
  )),
  legs: (c) => (
    <>
      <Trousers c={c} color="#2f3546" shoes={<Shoes color="#23262f" sole="#e9e4dc" />} w={33} />
      <path d="M-34 194H34L36 242Q0 251-36 242Z" fill={c.url("apron")} />
      <path d="M-18 212H18V226Q18 231 13 231H-13Q-18 231-18 226Z" fill={darken(c.p.primary, 0.12)} />
      <path d="M-18 212H18M0 212V231" stroke={lighten(c.p.primary, 0.45)} strokeWidth="1.5" strokeDasharray="3 2.4" />
    </>
  ),
  torso: (c) => (
    <>
      <path d="M-13 124C-26 128-46 129-49 146C-49 166-38 180-36 206Q0 211 36 206C38 180 49 166 49 146C46 129 26 128 13 124Z" fill={c.url("top")} />
      <Neck c={c} w={12} />
      <path d="M-22 128L-20 156M22 128L20 156" stroke={darken(c.p.primary, 0.12)} strokeWidth="6" />
      <path d="M-24 154Q0 160 24 154C26 172 36 176 35.4 206H-35.4C-36 176-26 172-24 154Z" fill={c.url("apron")} />
      <path d="M-23 157.6Q0 163.4 23 157.6" fill="none" stroke={lighten(c.p.primary, 0.45)} strokeWidth="1.5" strokeDasharray="3 2.4" />
      {/* Fork and spoon badge */}
      <g stroke="#fff" strokeWidth="2.2" strokeLinecap="round" fill="none">
        <path d="M-5 171V188M-8.4 171V175.6Q-5 180-1.6 175.6V171" />
        <path d="M6 179V188" /><ellipse cx="6" cy="174.6" rx="2.6" ry="3.8" fill="#fff" stroke="none" />
      </g>
      <path d="M-17 121Q0 137 17 121L20 129Q0 147-20 129Z" fill={c.p.accent} />
      <path d="M-3 137L-13 154Q-3 156 0 143Q4 156 13 152L4 137Z" fill={darken(c.p.accent, 0.16)} />
      <circle cx="0" cy="138.4" r="4.6" fill={lighten(c.p.accent, 0.14)} />
    </>
  ),
  head: (c) => {
    const hair = c.p.hair ?? LEO_HAIR;
    const curls: [number, number, number][] = [
      [-36, 52, 11], [-38, 38, 11.5], [-30, 24, 13], [-15, 15, 14], [3, 12, 14.5], [20, 17, 14], [33, 28, 12.5], [39, 42, 11], [36, 55, 10],
      [-20, 33, 13], [-4, 30, 13.5], [13, 32, 13], [26, 40, 11.5], [-29, 43, 10],
    ];
    return (
      <>
        <Skull c={c} face={FACE_STRONG} blush={0.9} />
        <path d="M-37 74C-38 96-34 112-20 120C-9 127 9 127 20 120C34 112 38 96 37 74C34 84 31 92 24 93C14 94 9 92 0 95C-9 92-14 94-24 93C-31 92-34 84-37 74Z" fill={c.url("hair")} />
        <path d="M-26 108Q-20 117-10 119M24 109Q19 116 11 119" fill="none" stroke={lighten(hair, 0.3)} strokeWidth="1.8" strokeLinecap="round" opacity="0.5" />
        <Mouth shape={c.pose.face.mouth} y={105} line="#8a3b34" />
        <path d="M0 95C-5 91.6-15 93-19 100C-12 99.6-5 101 0 98.4C5 101 12 99.6 19 100C15 93 5 91.6 0 95Z" fill={hair} />
        <Eyes c={c} e={{ rx: 8, ry: 8.8, iris: "#4a2c18", line: LINE }} />
        <Brow c={c} x={-15.6} y={63} side={-1} color={hair} w={10} h={4.4} />
        <Brow c={c} x={15.6} y={63} side={1} color={hair} w={10} h={4.4} />
        {curls.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={i % 3 === 1 ? mix(hair, "#ffffff", 0.06) : hair} />)}
        {curls.map(([x, y, r], i) => (
          <path key={i} d={`M${x - r * 0.55} ${y + r * 0.05}A${r * 0.56} ${r * 0.56} 0 0 1 ${x + r * 0.3} ${y - r * 0.48}`} fill="none" stroke={lighten(hair, 0.34)} strokeWidth="1.9" strokeLinecap="round" opacity="0.55" />
        ))}
      </>
    );
  },
  upperArm: (c) => <path d={limb(34, 12.4, 11)} fill={c.url("sleeve")} />,
  foreArm: (c) => (
    <>
      <path d="M-8.4 0L-6.6 33H6.6L8.4 0Z" fill={mix(c.p.skin!, "#ffffff", 0.03)} />
      <path d="M-11 0A11 11 0 0 1 11 0L11.4 9Q0 12.6-11.4 9Z" fill={c.url("sleeve")} />
      <path d="M-11.6 5.4Q0 9 11.6 5.4L11.8 11.4Q0 15-11.8 11.4Z" fill="#e7ded2" />
    </>
  ),
  hand: (c, s) => skinHand(c, s, 1.08),
};

/* ------------------------------------------------------------------- Mia */

const MIA_HAIR = "#26212e";
export const mia: Artwork = {
  m: { ...HUMAN, sx: 31 },
  bust: BUST,
  backdrop: ["#effaf8", "#bfe3de"],
  cue: { dx: 8 },
  tempo: { move: 560, ease: "cubic-bezier(.35,.9,.4,1)", breathe: 4400 },
  poses: (m) => ({
    // Hands cupped together, head slightly inclined.
    idle: { R: { x: 4, y: m.sy + 36, h: 74, hand: "relax" }, L: { x: 4, y: m.sy + 40, h: 74, hand: "relax" }, head: { r: -4 }, face: { mouth: "soft" } },
    greeting: { R: { x: m.sx + 27, y: m.sy - 24, h: -170, hand: "open" }, face: { mouth: "smile" } },
    celebrating: { face: { mouth: "grin" } },
  }),
  defs: (c) => humanDefs(c, c.p.hair ?? MIA_HAIR, "#f7fafc", (
    <Grad id={c.id("scrub")} stops={[lighten(c.p.primary, 0.12), darken(c.p.primary, 0.14)]} />
  )),
  headBack: (c) => <path d="M-40 60C-50 90-50 112-42 124Q-22 130-12 116H12Q22 130 42 124C50 112 50 90 40 60Z" fill={darken(c.p.hair ?? MIA_HAIR, 0.35)} />,
  legs: (c) => (
    <>
      <Trousers c={c} color={c.url("scrub")} shoes={<Shoes color="#fff" sole={c.p.accent} />} w={28} />
      <path d="M-31 196L-36 243Q-22 248-8 245L-4 196Z" fill="#f4f8fb" />
      <path d="M31 196L36 243Q22 248 8 245L4 196Z" fill="#e3ebf1" />
      <path d="M-8 245L-4 196M8 245L4 196" stroke="#c3d0da" strokeWidth="1.4" />
      <path d="M-29 208H-14V222Q-21.5 226-29 222ZM14 208H29V222Q21.5 226 14 222Z" fill="#fff" stroke="#c3d0da" strokeWidth="1.3" />
      <path d="M20 211.5h3v3h3v3h-3v3h-3v-3h-3v-3h3z" fill="#ef6b73" />
    </>
  ),
  torso: (c) => (
    <>
      <path d="M-12 124C-22 128-38 129-40 145C-40 164-32 176-31 204H31C32 176 40 164 40 145C38 129 22 128 12 124Z" fill={c.url("scrub")} />
      <path d="M-12 122L0 147L12 122Z" fill={mix(c.p.skin!, "#ffffff", 0.05)} />
      <Neck c={c} w={9.4} />
      <path d="M-13 123L0 149L13 123" fill="none" stroke={lighten(c.p.primary, 0.42)} strokeWidth="2.4" />
      <path d="M-14 123C-24 128-38 129-40 145C-40 164-33 176-32 206H-5C-6 180-9 158-14 123Z" fill="#f7fafc" />
      <path d="M14 123C24 128 38 129 40 145C40 164 33 176 32 206H5C6 180 9 158 14 123Z" fill="#e9f0f5" />
      <path d="M-14 123L-24 131L-19 147L-8 166Z" fill="#fff" stroke="#c3d0da" strokeWidth="1.2" strokeLinejoin="round" />
      <path d="M14 123L24 131L19 147L8 166Z" fill="#fff" stroke="#c3d0da" strokeWidth="1.2" strokeLinejoin="round" />
      {/* Stethoscope */}
      <path d="M-13 121C-22 140-18 158-8 168M13 121C22 138 20 152 17 160" fill="none" stroke="#2f3b4c" strokeWidth="3" strokeLinecap="round" />
      <circle cx="17" cy="165" r="6" fill="#d6dee6" stroke="#2f3b4c" strokeWidth="2" /><circle cx="17" cy="165" r="2.2" fill="#8fa0b0" />
    </>
  ),
  head: (c) => {
    const hair = c.p.hair ?? MIA_HAIR;
    return (
      <>
        <path d="M-40 88C-48 42-34 17 0 17C34 17 48 42 40 88Z" fill={darken(hair, 0.2)} />
        <Skull c={c} face={FACE_SOFT} blush={1.25} ears={false} />
        <Mouth shape={c.pose.face.mouth} y={102} line="#a34550" s={0.94} />
        <Eyes c={c} e={{ rx: 8.2, ry: 9, iris: "#4b3528", line: LINE, lashes: true }} />
        <Brow c={c} x={-15.4} y={64} side={-1} color={mix(hair, c.p.skin!, 0.15)} w={7.8} h={2} />
        <Brow c={c} x={15.4} y={64} side={1} color={mix(hair, c.p.skin!, 0.15)} w={7.8} h={2} />
        <path d="M-33 50C-34 74-31 96-37 121C-49 119-50 96-46 74C-46 38-32 15 0 15C32 15 46 38 46 74C50 96 49 119 37 121C31 96 34 74 33 50C22 57 9 59 0 58.5C-9 59-22 57-33 50Z" fill={c.url("hair")} />
        <path d="M-33 50C-22 57-9 59 0 58.5C9 59 22 57 33 50" fill="none" stroke={darken(hair, 0.5)} strokeWidth="1.3" opacity="0.7" />
        <path d="M-14 57L-12 42M4 58L4 42M19 55L16 41" stroke={darken(hair, 0.4)} strokeWidth="1.2" strokeLinecap="round" opacity="0.6" />
        <path d="M-37 42C-30 30-16 25 2 26C18 27 30 32 37 43" fill="none" stroke={lighten(hair, 0.42)} strokeWidth="4" strokeLinecap="round" opacity="0.38" />
        <rect x="28" y="40" width="15" height="5" rx="2.5" fill={c.p.accent} transform="rotate(52 35 42)" />
      </>
    );
  },
  upperArm: () => <path d={limb(HUMAN.l1, 10.4, 9)} fill="#f1f6f9" stroke="#cfdae3" strokeWidth="1" />,
  foreArm: () => (
    <>
      <path d="M-9 0A9 9 0 0 1 9 0L8 31Q0 34-8 31Z" fill="#f1f6f9" />
      <path d="M-9 0L-8 31Q0 34 8 31L9 0" fill="none" stroke="#cfdae3" strokeWidth="1" />
      <path d="M-8.2 26Q0 29 8.2 26" fill="none" stroke="#cfdae3" strokeWidth="1.3" />
    </>
  ),
  hand: (c, s) => skinHand(c, s, 0.92),
};
