import React from "react";
import type { Artwork, Ctx, MouthShape } from "./types";
import { Brow, Eye, Grad, Hand, Mouth, Radial, darken, lighten, limb, mix } from "./parts";

/* Light-emitting faces, shared by Nova, Orbit and Echo. */

function LightEye({ c, x, y, side, w, h, color }: { c: Ctx; x: number; y: number; side: 1 | -1; w: number; h: number; color: string }) {
  const f = c.pose.face;
  const shape = f.eyes === "wink" ? (side === 1 ? "happy" : "open") : f.eyes;
  // Lids lower from the top; worried or doubtful brows tilt the eye's upper edge instead of drawing a brow.
  const [dy, r] = side === 1 ? f.browR : f.browL;
  const tilt = (r / 16) * h * 0.34 * side;
  const top = -h / 2 + f.lid * h * 0.8 + Math.max(-2, Math.min(2, dy * 0.4));
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="nx-j nx-gaze" style={{ transform: `translate(calc(${f.gaze[0] * 1.3}px + var(--nx-gx, 0) * 1px), calc(${f.gaze[1] * 1.1}px + var(--nx-gy, 0) * 1px))` }}>
        {shape === "open" ? (
          <g className="nx-blink">
            <path className="nx-morph" d={`M${-w / 2} ${top + 2 - tilt}Q0 ${top - 2.6} ${w / 2} ${top + 2 + tilt}V${h / 2 - w / 2}Q${w / 2} ${h / 2} 0 ${h / 2}Q${-w / 2} ${h / 2} ${-w / 2} ${h / 2 - w / 2}Z`} fill={color} stroke={color} strokeWidth="2.4" strokeLinejoin="round" />
          </g>
        ) : (
          <path d={shape === "happy" ? `M${-w * 0.8} 3Q0 ${-h * 0.62} ${w * 0.8} 3` : `M${-w * 0.8}-1Q0 ${h * 0.42} ${w * 0.8}-1`} fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" />
        )}
      </g>
    </g>
  );
}

const LIGHT_MOUTHS: Record<Exclude<MouthShape, "talk">, string> = {
  smile: "M-9-1Q0 6.5 9-1", grin: "M-11-3Q0-1 11-3Q8 9 0 9Q-8 9-11-3Z", laugh: "M-12-4Q0-2 12-4Q9 13 0 13Q-9 13-12-4Z",
  flat: "M-7 1H7", soft: "M-7 0Q0 4.5 7 0", sad: "M-7 3Q0-3 7 3", skew: "M-8 3Q-3-2 1 1T8-1", oh: "M0-4A4 5 0 1 1-.1-4Z",
};

/** Speech is shown as a moving level meter, which suits a synthetic voice better than lips. */
function LightMouth({ c, y, color, s = 1 }: { c: Ctx; y: number; color: string; s?: number }) {
  const m = c.pose.face.mouth;
  if (m === "talk") {
    return (
      <g transform={`translate(0 ${y + 1}) scale(${s})`}>
        {[-10, -5, 0, 5, 10].map((x, i) => (
          <g key={x} transform={`translate(${x} 0)`}>
            <rect className={`nx-level nx-l${i % 3}`} x="-1.5" y={-7 + Math.abs(x) * 0.36} width="3" height={14 - Math.abs(x) * 0.72} rx="1.5" fill={color} />
          </g>
        ))}
      </g>
    );
  }
  const filled = m === "grin" || m === "laugh";
  return <path transform={`translate(0 ${y}) scale(${s})`} d={LIGHT_MOUTHS[m]} fill={filled ? color : "none"} stroke={color} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />;
}

/* ------------------------------------------------------------------ Nova */

export const nova: Artwork = {
  m: { sx: 39, sy: 145, l1: 31, l2: 29, hw: 47, ear: 70, chin: 112, neck: 116 },
  bust: [-84, -6, 168],
  backdrop: ["#2c405a", "#101926"],
  // Servo motion: brisk, even, no overshoot.
  tempo: { move: 300, ease: "cubic-bezier(.65,0,.35,1)", breathe: 3200 },
  floats: true,
  full: [-160, -24, 320],
  cue: { dx: 8 },
  poses: (m) => ({ idle: { R: { x: m.sx + 15, y: m.sy + 50, h: 6, hand: "relax" }, L: { x: m.sx + 15, y: m.sy + 50, h: 6, hand: "relax" } } }),
  defs: (c) => (
    <>
      <Grad id={c.id("shell")} a={[0.1, 0, 0.85, 1]} stops={["#ffffff", "#dfe8f1", "#93a7bd"]} />
      <Grad id={c.id("limb")} a={[0, 0, 1, 0]} stops={["#f7fafd", "#cbd8e5", "#94a7bb"]} />
      <Grad id={c.id("glass")} a={[0.2, 0, 0.7, 1]} stops={["#26384d", c.p.secondary, "#070a0e"]} />
      <Grad id={c.id("joint")} stops={[lighten(c.p.primary, 0.15), darken(c.p.primary, 0.4)]} />
      <Radial id={c.id("core")} c={[0.5, 0.5, 0.5]} stops={[[0, "#ffffff"], [0.4, c.p.accent], [1, c.p.accent, 0]]} />
      <linearGradient id={c.id("beam")} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c.p.accent} stopOpacity=".75" /><stop offset="1" stopColor={c.p.accent} stopOpacity="0" /></linearGradient>
    </>
  ),
  back: (c) => <path className="nx-glow" d="M-15 226L-30 280H30L15 226Z" fill={c.url("beam")} />,
  torso: (c) => (
    <>
      <path d="M-13 108H13V134H-13Z" fill={c.url("joint")} />
      <path d="M-13 116H13M-13 122.5H13" stroke="#0c1118" strokeWidth="1.6" opacity="0.6" />
      <path d="M-24 197Q0 190 24 197L16 226Q0 233-16 226Z" fill={c.url("joint")} />
      <ellipse cx="0" cy="227" rx="15" ry="4.6" fill={c.p.accent} />
      <path d="M-26 129Q0 122 26 129C42 132 49 142 46 158C43 180 34 194 26 201Q0 210-26 201C-34 194-43 180-46 158C-49 142-42 132-26 129Z" fill={c.url("shell")} />
      <path d="M-30 184Q0 194 30 184" fill="none" stroke="#7f93a8" strokeWidth="1.6" />
      <path d="M-20 131Q0 146 20 131" fill="none" stroke="#7f93a8" strokeWidth="1.6" />
      <circle cx="0" cy="163" r="13" fill={c.url("glass")} stroke="#8497ab" strokeWidth="1.6" />
      <circle className="nx-glow" cx="0" cy="163" r="10.5" fill={c.url("core")} />
      <path d="M-36 146Q-35 164-28 176" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" opacity="0.8" />
    </>
  ),
  head: (c) => (
    <>
      {/* Swept antenna fin: gives the head a direction and a recognisable outline. */}
      <path d="M34 34L50-2Q53-6 54-1L50 44Z" fill={c.url("limb")} />
      <circle className="nx-glow" cx="52.5" cy="-3" r="4.6" fill={c.p.accent} />
      <path d="M-34 34L-41 16Q-42 12-39 13L-24 28Z" fill="#a9bacb" />
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${s * 47} 71)`}>
          <rect x="-7" y="-16" width="14" height="32" rx="6.5" fill={c.url("joint")} />
          <rect className="nx-glow" x="-1.7" y="-9" width="3.4" height="18" rx="1.7" fill={c.p.accent} />
        </g>
      ))}
      <path d="M0 21C32 21 46 32 47 62C48 98 34 114 0 114C-34 114-48 98-47 62C-46 32-32 21 0 21Z" fill={c.url("shell")} />
      <path d="M0 40C27 40 37 45 38 66C39 93 29 103 0 103C-29 103-39 93-38 66C-37 45-27 40 0 40Z" fill={c.url("glass")} stroke="#7f93a8" strokeWidth="1.6" />
      <path d="M-32 58C-31 48-22 45-8 44.5L-20 70Q-30 74-32 58Z" fill="#fff" opacity="0.1" />
      <path d="M-30 32Q-14 25 6 25" fill="none" stroke="#fff" strokeWidth="3.6" strokeLinecap="round" />
      <path d="M0 21V39" stroke="#9db0c3" strokeWidth="1.6" />
      <g className="nx-lit">
        <LightEye c={c} x={-16} y={69} side={-1} w={11} h={19} color={c.p.accent} />
        <LightEye c={c} x={16} y={69} side={1} w={11} h={19} color={c.p.accent} />
        <LightMouth c={c} y={89} color={c.p.accent} s={0.9} />
      </g>
    </>
  ),
  upperArm: (c) => (<><circle r="11" fill={c.url("joint")} /><path d="M-8 4Q0-1 8 4L7 26Q0 30-7 26Z" fill={c.url("limb")} /></>),
  foreArm: (c) => (<><circle r="6.8" fill={c.url("joint")} /><path d="M-7 5Q0 1 7 5L9.6 26Q0 31-9.6 26Z" fill={c.url("limb")} /><path d="M-8.6 21.5Q0 25.5 8.6 21.5" fill="none" stroke={c.p.accent} strokeWidth="2.2" /></>),
  hand: (c, s) => <Hand shape={s} fill={mix(c.p.primary, "#ffffff", 0.28)} line={darken(c.p.primary, 0.4)} fingers={3} s={0.95} />,
};

/* ----------------------------------------------------------------- Orbit */

const RING = "M84 0A84 22 0 0 1-84 0";
const RING_BACK = "M-84 0A84 22 0 0 1 84 0";
export const orbit: Artwork = {
  m: { sx: 44, sy: 166, l1: 28, l2: 28, hw: 54, ear: 112, chin: 172, neck: 122 },
  bust: [-94, 28, 188],
  full: [-124, 6, 248],
  backdrop: ["#3a2f70", "#130e2b"],
  tempo: { move: 700, ease: "cubic-bezier(.3,.7,.3,1)", breathe: 4800 },
  floats: true,
  cue: { dx: 6, dy: -8 },
  poses: (m) => ({ idle: { R: { x: m.sx + 26, y: m.sy + 32, h: -24, hand: "relax" }, L: { x: m.sx + 26, y: m.sy + 32, h: -24, hand: "relax" } } }),
  defs: (c) => (
    <>
      <Radial id={c.id("orb")} c={[0.34, 0.26, 0.86]} stops={[[0, lighten(c.p.accent, 0.62)], [0.3, c.p.accent], [0.68, c.p.primary], [1, "#2a1770"]]} />
      <Radial id={c.id("aura")} c={[0.5, 0.5, 0.5]} stops={[[0.45, c.p.glow!, 0.55], [1, c.p.glow!, 0]]} />
      <Radial id={c.id("rim")} c={[0.5, 0.42, 0.58]} stops={[[0.76, "#7ff0ff", 0], [1, "#7ff0ff", 0.75]]} />
      <Grad id={c.id("ring")} a={[0, 0, 1, 0]} stops={["#ffd7f4", lighten(c.p.accent, 0.3), "#7ff0ff"]} />
      <Radial id={c.id("mitt")} stops={[[0, "#ffffff"], [0.5, lighten(c.p.accent, 0.45)], [1, c.p.primary]]} />
    </>
  ),
  headBack: (c) => (
    <>
      <circle className="nx-glow" cx="0" cy="122" r="80" fill={c.url("aura")} />
      <g transform="translate(0 130) rotate(-15)">
        <path d={RING_BACK} fill="none" stroke={c.url("ring")} strokeWidth="5" opacity="0.45" />
        <g className="nx-moon nx-moon--back"><circle r="6.5" fill="#b9f6ff" /></g>
      </g>
    </>
  ),
  head: (c) => (
    <>
      <circle cx="0" cy="122" r="54" fill={c.url("orb")} />
      <path d="M-46 142C-24 168 22 170 48 138C40 172-24 186-46 142Z" fill="#7ff0ff" opacity="0.18" />
      <path d="M-50 112C-30 96-8 120 14 104C30 93 42 98 52 108" fill="none" stroke="#fff" strokeWidth="7" opacity="0.09" />
      <circle cx="0" cy="122" r="54" fill={c.url("rim")} />
      <path d="M-38 100C-34 86-22 77-9 75" fill="none" stroke="#fff" strokeWidth="6.5" strokeLinecap="round" opacity="0.8" />
      <circle cx="3" cy="75" r="3" fill="#fff" opacity="0.8" />
      <g className="nx-lit">
        <LightEye c={c} x={-17} y={109} side={-1} w={12} h={24} color="#ffffff" />
        <LightEye c={c} x={17} y={109} side={1} w={12} h={24} color="#ffffff" />
        <LightMouth c={c} y={130} color="#ffffff" />
      </g>
      <g transform="translate(0 130) rotate(-15)">
        <path d={RING} fill="none" stroke={c.url("ring")} strokeWidth="5" strokeLinecap="round" />
        <path d={RING} fill="none" stroke="#fff" strokeWidth="1.4" opacity="0.7" transform="translate(0 -1)" />
        <g className="nx-moon nx-moon--front"><circle r="7.5" fill="#dffbff" /><circle r="7.5" fill="#7ff0ff" opacity="0.5" /><circle cx="-2.4" cy="-2.4" r="2.2" fill="#fff" /></g>
      </g>
    </>
  ),
  // The hands are part of the same field as the ring, so nothing connects them.
  hand: (c, s) => <Hand shape={s} fill={lighten(c.p.accent, 0.42)} line={c.p.primary} fingers={3} s={1.15} />,
};

/* ----------------------------------------------------------------- Pixel */

const PX_EAR = "M0 0V-10H8V-20H16V-30H26V-20H32V0Z";
export const pixel: Artwork = {
  m: { sx: 31, sy: 168, l1: 27, l2: 25, hw: 52, ear: 104, chin: 148, neck: 150 },
  bust: [-92, 12, 176],
  backdrop: ["#efeaff", "#c4b7ff"],
  tempo: { move: 280, ease: "cubic-bezier(.3,1.5,.5,1)", breathe: 2200 },
  cue: { dx: 2, dy: -14 },
  poses: (m) => ({
    idle: { R: { x: m.sx + 20, y: m.sy + 34, h: -20, hand: "relax" }, L: { x: m.sx + 20, y: m.sy + 34, h: -20, hand: "relax" }, head: { r: 3 }, face: { mouth: "grin", lid: 0.03 } },
    greeting: { face: { mouth: "laugh" }, head: { r: 9 } },
    thinking: { head: { r: -10 } },
  }),
  defs: (c) => (
    <>
      <Grad id={c.id("body")} a={[0.1, 0, 0.8, 1]} stops={[lighten(c.p.primary, 0.32), c.p.primary, mix(c.p.primary, "#e8872a", 0.55)]} />
      <Grad id={c.id("side")} stops={[mix(c.p.primary, "#e8872a", 0.6), mix(c.p.primary, "#b9551b", 0.75)]} />
      <Radial id={c.id("face")} c={[0.45, 0.3, 0.8]} stops={[[0, "#fffbe8"], [1, "#ffe9a8"]]} />
    </>
  ),
  back: (c) => (
    // Tail: a cable ending in a plug.
    <g transform="translate(18 226)">
      <g className="nx-sway">
        <path d="M0 0C34 16 62 0 56-26C52-42 66-52 74-44" fill="none" stroke={c.p.secondary} strokeWidth="6.5" strokeLinecap="round" />
        <g transform="translate(77 -46) rotate(52)">
          <path d="M-4.5-10V-19M4.5-10V-19" stroke="#c9ccda" strokeWidth="3.6" strokeLinecap="round" />
          <rect x="-10" y="-12" width="20" height="17" rx="5" fill={c.p.accent} />
        </g>
      </g>
    </g>
  ),
  legs: (c) => (
    <>
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${s * 17} 0)`}>
          <rect x="-10" y="224" width="20" height="50" rx="8" fill={c.url("side")} />
          <path d="M-14 287V276Q-14 268-5 268H6Q15 268 15 276V287Q0 290-14 287Z" fill={c.p.accent} />
          <path d="M-14 282.5H15V287Q0 290-14 287Z" fill="#fff" />
        </g>
      ))}
    </>
  ),
  torso: (c) => (
    <>
      <rect x="-27" y="148" width="66" height="94" rx="20" fill={c.url("side")} />
      <rect x="-35" y="148" width="68" height="94" rx="20" fill={c.url("body")} />
      <rect x="-23" y="172" width="44" height="54" rx="12" fill={c.p.secondary} />
      <path d="M-14 191H-8V185H-2V191H4V197H-2V203H-8V197H-14Z" fill="#fff" />
      <circle cx="13" cy="188" r="3.6" fill={c.p.accent} /><circle cx="13" cy="199" r="3.6" fill="#5fe0c0" />
      <path d="M-14 213H-6M-2 213H6" stroke="#7d7d94" strokeWidth="3.4" strokeLinecap="round" />
    </>
  ),
  head: (c) => (
    <>
      <g transform="translate(-50 62)"><path d={PX_EAR} fill={c.url("side")} transform="translate(6 0)" /><path d={PX_EAR} fill={c.url("body")} /><path d="M10-1V-10H16V-18H22V-1Z" fill={c.p.accent} /></g>
      <g transform="translate(46 62) scale(-1 1)"><path d={PX_EAR} fill={c.url("side")} transform="translate(-7 0)" /><path d={PX_EAR} fill={c.url("body")} /><path d="M10-1V-10H16V-18H22V-1Z" fill={c.p.accent} /></g>
      <rect x="-42" y="56" width="98" height="94" rx="24" fill={c.url("side")} />
      <rect x="-52" y="56" width="100" height="94" rx="24" fill={c.url("body")} />
      <rect x="-43" y="72" width="82" height="69" rx="18" fill={c.url("face")} />
      <path d="M-38 66Q-30 61-14 61" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.75" />
      <g fill={c.p.accent} opacity="0.85">
        <path d="M-39 117H-33V111H-27V117H-33V123H-39Z" /><path d="M23 117H29V111H35V117H29V123H23Z" />
      </g>
      <Mouth shape={c.pose.face.mouth} x={-2} y={123} line="#7a3b2a" s={0.95} teeth={false} />
      <Eye c={c} x={-21} y={101} side={-1} e={{ rx: 12, ry: 13.5, iris: "#4a3aa8", lid: "#ffd568", line: c.p.secondary, ir: 9.5 }} />
      <Eye c={c} x={17} y={101} side={1} e={{ rx: 12, ry: 13.5, iris: "#4a3aa8", lid: "#ffd568", line: c.p.secondary, ir: 9.5 }} />
      <Brow c={c} x={-21} y={80} side={-1} color={mix(c.p.primary, "#a2471b", 0.8)} w={7} h={3} />
      <Brow c={c} x={17} y={80} side={1} color={mix(c.p.primary, "#a2471b", 0.8)} w={7} h={3} />
    </>
  ),
  upperArm: (c) => <path d={limb(27, 9, 8)} fill={c.url("side")} />,
  foreArm: (c) => <path d={limb(25, 8, 7.6)} fill={c.url("body")} />,
  hand: (c, s) => <Hand shape={s} fill={c.p.accent} line={darken(c.p.accent, 0.35)} fingers={3} s={1.05} />,
};

/* ------------------------------------------------------------------ Echo */

export const echo: Artwork = {
  m: { sx: 30, sy: 142, l1: 37, l2: 34, hw: 32, ear: 74, chin: 114, neck: 118 },
  bust: [-80, -2, 160],
  backdrop: ["#c9d8e6", "#7f9bb5"],
  tempo: { move: 760, ease: "cubic-bezier(.45,0,.15,1)", breathe: 5200 },
  cue: { dx: 26, dy: 2 },
  poses: (m) => ({
    // Fingertips together, still.
    idle: { R: { x: 9, y: m.sy + 38, h: 96, hand: "relax" }, L: { x: 9, y: m.sy + 38, h: 96, hand: "relax" } },
    greeting: { R: { x: m.sx + 20, y: m.sy - 22, h: -176, hand: "open" }, head: { r: 2 }, face: { mouth: "smile" } },
    // A single raised hand rather than a leap.
    celebrating: { L: { x: 6, y: m.sy + 20, h: 100, hand: "relax" }, face: { mouth: "smile" } },
    happy: { face: { mouth: "smile" } },
    gesture: { face: { mouth: "smile" } }, recommending: { face: { mouth: "smile" } }, success: { face: { mouth: "smile" } },
  }),
  defs: (c) => (
    <>
      <Grad id={c.id("shell")} a={[0.1, 0, 0.9, 1]} stops={["#ffffff", c.p.primary, "#aebbc8"]} />
      <Grad id={c.id("suit")} a={[0, 0, 1, 1]} stops={["#3c4654", c.p.secondary]} />
      <Grad id={c.id("limb")} a={[0, 0, 1, 0]} stops={["#ffffff", "#dbe2e9", "#a5b3c1"]} />
    </>
  ),
  headBack: (c) => (
    // Concentric arcs: the character's name, and its reaction to sound.
    <g fill="none" stroke="#fff" strokeLinecap="round">
      {[46, 57, 68].map((r, i) => (
        <path key={r} className={`nx-echo nx-e${i}`} strokeWidth={4 - i * 0.8} stroke={i === 0 ? "#ffffff" : lighten(c.p.accent, 0.35)}
          d={`M${-r * 0.8} ${70 - r * 0.6}A${r} ${r} 0 0 0 ${-r * 0.8} ${70 + r * 0.6}M${r * 0.8} ${70 - r * 0.6}A${r} ${r} 0 0 1 ${r * 0.8} ${70 + r * 0.6}`} />
      ))}
    </g>
  ),
  legs: (c) => (
    <>
      {[-1, 1].map((s) => (
        <g key={s} transform={`scale(${s} 1)`}>
          <path d="M1 194H22C24 222 20 250 17 280H7C6 250 3 226 1 206Z" fill={c.url("suit")} />
          <path d="M6.5 236Q12 231 18.5 236L16.5 270Q12 274 8.5 270Z" fill={s === 1 ? "#c5cfd9" : "#f3f6f9"} />
          <path d="M6 277H17Q22 281 23 287H5Z" fill={s === 1 ? "#c5cfd9" : "#f3f6f9"} />
        </g>
      ))}
    </>
  ),
  torso: (c) => (
    <>
      <path d="M-7.5 104H7.5V136H-7.5Z" fill={c.url("suit")} />
      <path d="M-7.5 115H7.5M-7.5 121H7.5M-7.5 127H7.5" stroke="#7f90a3" strokeWidth="1.2" opacity="0.6" />
      <path d="M-10 128C-20 131-34 131-37 143C-36 162-20 172-19 188L-23 204Q0 212 23 204L19 188C20 172 36 162 37 143C34 131 20 131 10 128Z" fill={c.url("suit")} />
      <path d="M-10 128C-20 131-34 131-37 143C-36 158-24 167-18 174Q-8 170-2.6 178V137Q-8 134-10 128Z" fill={c.url("shell")} />
      <path d="M10 128C20 131 34 131 37 143C36 158 24 167 18 174Q8 170 2.6 178V137Q8 134 10 128Z" fill={c.url("shell")} />
      <path className="nx-glow" d="M0 142V186" stroke={c.p.glow} strokeWidth="2.8" strokeLinecap="round" />
      <path d="M-21 196Q0 190 21 196L23 205Q0 213-23 205Z" fill={c.url("shell")} />
    </>
  ),
  head: (c) => (
    <>
      <path d="M0 15C27 15 39 34 38 62C37 84 31 98 20 106H-20C-31 98-37 84-38 62C-39 34-27 15 0 15Z" fill={c.url("suit")} />
      <path d="M-26 34C-20 25-10 21 0 21" fill="none" stroke="#8496aa" strokeWidth="2.6" strokeLinecap="round" opacity="0.8" />
      <path d="M0 31C22 31 31 44 31 66C31 90 18 115 0 115C-18 115-31 90-31 66C-31 44-22 31 0 31Z" fill={c.url("shell")} />
      <path d="M0 31V50" stroke="#a9b7c5" strokeWidth="1.5" />
      <circle className="nx-glow" cx="0" cy="53" r="2.6" fill={c.p.accent} />
      <path d="M-28 66Q-29 62-25 61.5Q0 57 25 61.5Q29 62 28 66C28 77 23 82.5 14 83Q0 84-14 83C-23 82.5-28 77-28 66Z" fill={c.p.secondary} />
      <path d="M-24 65Q-12 61.5 0 61.5" fill="none" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" opacity="0.35" />
      <g className="nx-lit">
        <LightEye c={c} x={-14.5} y={72} side={-1} w={8} h={12} color="#a9e2ff" />
        <LightEye c={c} x={14.5} y={72} side={1} w={8} h={12} color="#a9e2ff" />
      </g>
      <LightMouth c={c} y={97} color="#3f5266" s={0.8} />
    </>
  ),
  upperArm: (c) => (<><path d={limb(37, 7.4, 5.6)} fill={c.url("suit")} /><path d="M-9.5-2A9.5 9.5 0 0 1 9.5-2L7.6 22Q0 27-7.6 22Z" fill={c.url("limb")} /></>),
  foreArm: (c) => (<><circle r="5.6" fill={c.url("suit")} /><path d="M-5.8 5Q0 1 5.8 5L5.6 31Q0 34-5.6 31Z" fill={c.url("limb")} /></>),
  hand: (c, s) => <Hand shape={s} fill="#3a4553" line="#8fa1b4" s={0.82} />,
};

/* ------------------------------------------------------------------ Lumi */

const LUMI_EAR = "M0 0C-8-22 0-58 26-74C34-46 34-20 24 4Z";
export const lumi: Artwork = {
  m: { sx: 29, sy: 180, l1: 25, l2: 23, hw: 52, ear: 112, chin: 152, neck: 156 },
  bust: [-92, 14, 176],
  backdrop: ["#fff9e6", "#ffdf9f"],
  tempo: { move: 480, ease: "cubic-bezier(.3,1.5,.5,1)", breathe: 3000 },
  cue: { dx: 16, dy: -8 },
  poses: (m) => ({
    idle: { R: { x: 9, y: m.sy + 26, h: 100, hand: "relax" }, L: { x: 9, y: m.sy + 26, h: 100, hand: "relax" }, head: { r: 3 }, face: { lid: 0.04 } },
    happy: { face: { mouth: "laugh" } },
  }),
  defs: (c) => (
    <>
      <Grad id={c.id("fur")} a={[0.1, 0, 0.8, 1]} stops={[lighten(c.p.primary, 0.34), c.p.primary, mix(c.p.primary, "#1f8f83", 0.5)]} />
      <Grad id={c.id("ear")} stops={["#fff3c4", c.p.accent]} />
      <Radial id={c.id("lamp")} c={[0.5, 0.5, 0.5]} stops={[[0, "#ffffff"], [0.32, "#ffe89a"], [0.5, c.p.accent, 0.55], [1, c.p.accent, 0]]} />
      <Grad id={c.id("wing")} a={[0, 0, 1, 1]} stops={["#ffffff", "#b8f3ff", "#c9b6ff"]} />
    </>
  ),
  back: (c) => (
    <>
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${s * 20} 188) scale(${s} 1)`}>
          <g className="nx-flutter">
            <path d="M0 0C14-34 50-40 62-26C68-8 40 10 0 6Z" fill={c.url("wing")} opacity="0.85" stroke="#fff" strokeWidth="1.5" />
            <path d="M0 6C24 6 46 14 44 30C34 42 10 30 0 12Z" fill={c.url("wing")} opacity="0.75" stroke="#fff" strokeWidth="1.5" />
          </g>
        </g>
      ))}
      <g transform="translate(20 262)">
        <g className="nx-sway">
          <path d="M-4 6C30 20 66 8 66-22C66-40 52-46 48-34C44-16 24-14-4-16Z" fill={c.url("fur")} />
          <path d="M66-22C66-40 52-46 48-34Q50-26 55-27Q58-19 66-22Z" fill={c.p.accent} />
        </g>
      </g>
    </>
  ),
  legs: (c) => (
    <>
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${s * 20} 278) scale(${s} 1)`}>
          <path d="M-15 9C-18-8 14-14 19 3Q20 10 14 10H-11Z" fill={c.url("fur")} />
          <path d="M7 3.5V9M13 3V8.5" stroke={mix(c.p.primary, "#14564f", 0.6)} strokeWidth="1.5" strokeLinecap="round" />
        </g>
      ))}
    </>
  ),
  torso: (c) => (
    <>
      <path d="M-24 152C-42 176-48 212-42 246C-38 274-20 280 0 280C20 280 38 274 42 246C48 212 42 176 24 152Z" fill={c.url("fur")} />
      <path d="M-23 214C-26 252-14 270 0 270C14 270 26 252 23 214Q0 200-23 214Z" fill={c.p.secondary} />
      <path d="M-29 160L-31 178L-22 175L-19 191L-9 183L0 199L9 183L19 191L22 175L31 178L29 160Q0 146-29 160Z" fill="#fffdf3" stroke="#fffdf3" strokeWidth="3" strokeLinejoin="round" />
    </>
  ),
  head: (c) => {
    const dark = mix(c.p.primary, "#14564f", 0.6);
    return (
      <>
        {[-1, 1].map((s) => (
          <g key={s} transform={`translate(${s * 12} 66) scale(${s} 1)`}>
            <g className="nx-feeler">
              <path d="M0 0C0-22 6-36 18-38" fill="none" stroke={dark} strokeWidth="3.4" strokeLinecap="round" />
              <circle className="nx-glow" cx="21" cy="-39" r="14" fill={c.url("lamp")} />
              <circle cx="21" cy="-39" r="5.6" fill="#ffe48a" /><circle cx="19.4" cy="-41" r="1.9" fill="#fff" />
            </g>
          </g>
        ))}
        {[-1, 1].map((s) => (
          <g key={s} transform={`translate(${s * 28} 88) scale(${s} 1) rotate(26)`}>
            <g className="nx-ear">
              <path d={LUMI_EAR} fill={c.url("fur")} />
              <path d="M6-4C2-22 8-46 23-58C27-38 26-20 19-3Z" fill={c.url("ear")} />
            </g>
          </g>
        ))}
        <path d="M-12 66L-6 56L0 64L7 54L12 66C38 68 50 86 51 106L60 114L51 120L55 132L43 134C32 150 16 154 0 154C-16 154-32 150-43 134L-55 132L-51 120L-60 114L-51 106C-50 86-38 68-12 66Z" fill={c.url("fur")} stroke={c.url("fur")} strokeWidth="3" strokeLinejoin="round" />
        <path d="M0 96C10 82 38 84 40 106C42 134 22 150 0 150C-22 150-42 134-40 106C-38 84-10 82 0 96Z" fill={c.p.secondary} />
        {[-1, 1].map((s) => <ellipse key={s} cx={s * 31} cy="129" rx="7.5" ry="5" fill="#ff9fb0" opacity="0.7" />)}
        <Eye c={c} x={-20} y={111} side={-1} e={{ rx: 11.5, ry: 13.5, iris: "#1f7f8c", lid: "#dff3d6", line: "#24353a", ir: 10 }} />
        <Eye c={c} x={20} y={111} side={1} e={{ rx: 11.5, ry: 13.5, iris: "#1f7f8c", lid: "#dff3d6", line: "#24353a", ir: 10 }} />
        <Brow c={c} x={-20} y={90} side={-1} color={dark} w={6.5} h={2.6} />
        <Brow c={c} x={20} y={90} side={1} color={dark} w={6.5} h={2.6} />
        <path d="M-4.5 124.5Q0 121.5 4.5 124.5Q3.5 129.5 0 130.5Q-3.5 129.5-4.5 124.5Z" fill="#f0788c" />
        <Mouth shape={c.pose.face.mouth} y={136} line="#5a3a3a" s={0.8} teeth={false} />
      </>
    );
  },
  upperArm: (c) => <path d={limb(25, 9.6, 8.6)} fill={c.url("fur")} />,
  foreArm: (c) => <path d={limb(23, 8.6, 7.8)} fill={c.url("fur")} />,
  hand: (c, s) => <Hand shape={s} fill={lighten(c.p.primary, 0.3)} line={mix(c.p.primary, "#14564f", 0.6)} fingers={3} s={0.98} />,
};
