"use client";
import { jsxs as u, Fragment as y, jsx as n } from "react/jsx-runtime";
import { useId as tn, useRef as j, useEffect as P, useState as N, useMemo as dt } from "react";
const ft = {
  alex: {
    id: "alex",
    name: "Alex",
    role: "Professional business assistant",
    personality: "Composed, precise, reassuring.",
    style: "human",
    palette: { primary: "#1F3A5F", secondary: "#E7ECF3", accent: "#C9A24B", skin: "#E8B892" },
    defaultTone: "formal",
    voiceHint: "Even-paced, warm baritone/alto, minimal inflection."
  },
  emma: {
    id: "emma",
    name: "Emma",
    role: "Friendly customer service assistant",
    personality: "Warm, upbeat, quick to reassure.",
    style: "human",
    palette: { primary: "#E8637A", secondary: "#FFE8EC", accent: "#FFB4C2", skin: "#F3C9A4" },
    defaultTone: "friendly",
    voiceHint: "Bright, conversational, rising intonation on greetings."
  },
  sophia: {
    id: "sophia",
    name: "Sophia",
    role: "Luxury shopping consultant",
    personality: "Elegant, attentive, understated.",
    style: "human",
    palette: { primary: "#2B2630", secondary: "#F3EFE6", accent: "#C5A572", skin: "#D9A679" },
    defaultTone: "formal",
    voiceHint: "Slow, refined cadence, soft consonants."
  },
  leo: {
    id: "leo",
    name: "Leo",
    role: "Restaurant & hospitality assistant",
    personality: "Energetic, generous, quick gestures.",
    style: "human",
    palette: { primary: "#D9641E", secondary: "#FFF1E3", accent: "#2F8F5B", skin: "#C98455" },
    defaultTone: "energetic",
    voiceHint: "Fast, animated, exclamatory."
  },
  mia: {
    id: "mia",
    name: "Mia",
    role: "Caring healthcare assistant",
    personality: "Gentle, patient, careful phrasing.",
    style: "human",
    palette: { primary: "#3E8E8E", secondary: "#EAF6F6", accent: "#8FD1C6", skin: "#E3B899" },
    defaultTone: "calm",
    voiceHint: "Slow, soothing, soft volume."
  },
  nova: {
    id: "nova",
    name: "Nova",
    role: "Futuristic intelligent robot",
    personality: "Analytical, direct, dry humour.",
    style: "robot",
    palette: { primary: "#3A4A5C", secondary: "#101418", accent: "#5FD4FF", glow: "#5FD4FF", cue: "#2A9FD0" },
    defaultTone: "futuristic",
    voiceHint: "Synthesised, clipped, slight metallic timbre."
  },
  orbit: {
    id: "orbit",
    name: "Orbit",
    role: "Floating digital intelligence",
    personality: "Serene, ambient, orbiting motion.",
    style: "floating",
    palette: { primary: "#6C4FD6", secondary: "#0D0B1A", accent: "#9B7BFF", glow: "#B79CFF", cue: "#8566E8" },
    defaultTone: "futuristic",
    voiceHint: "Airy, reverberant, unhurried."
  },
  pixel: {
    id: "pixel",
    name: "Pixel",
    role: "Playful technology companion",
    personality: "Curious, bouncy, mischievous.",
    style: "fictional-tech",
    palette: { primary: "#FFC93C", secondary: "#2E2E3A", accent: "#FF6F91", glow: "#FFD966", cue: "#7355DB" },
    defaultTone: "playful",
    voiceHint: "High-pitched, chirpy, short bursts."
  },
  echo: {
    id: "echo",
    name: "Echo",
    role: "Minimalistic futuristic humanoid",
    personality: "Quiet, economical, deliberate.",
    style: "humanoid",
    palette: { primary: "#E4E7EB", secondary: "#15181C", accent: "#7FA7C9", glow: "#BFD6E8", cue: "#3F5F7D" },
    defaultTone: "calm",
    voiceHint: "Flat affect, precise diction, low volume."
  },
  lumi: {
    id: "lumi",
    name: "Lumi",
    role: "Friendly magical creature",
    personality: "Whimsical, gentle, glowing when happy.",
    style: "creature",
    palette: { primary: "#7ED6A5", secondary: "#FFF7E0", accent: "#FFD166", glow: "#B6F2D1", cue: "#1F8F83" },
    defaultTone: "playful",
    voiceHint: "Soft, musical, small laughs."
  }
};
function w(e, t, s) {
  const r = (i, o) => parseInt(i.slice(1 + o * 2, 3 + o * 2), 16);
  return "#" + [0, 1, 2].map((i) => Math.round(r(e, i) + (r(t, i) - r(e, i)) * s).toString(16).padStart(2, "0")).join("");
}
const C = (e, t) => w(e, "#ffffff", t), b = (e, t) => w(e, "#1a1030", t);
function S({ id: e, stops: t, a: s = [0, 0, 0, 1] }) {
  return /* @__PURE__ */ n("linearGradient", { id: e, x1: s[0], y1: s[1], x2: s[2], y2: s[3], children: t.map((r, i) => /* @__PURE__ */ n("stop", { offset: i / (t.length - 1), stopColor: r }, i)) });
}
function X({ id: e, stops: t, c: s = [0.38, 0.3, 0.8] }) {
  return /* @__PURE__ */ n("radialGradient", { id: e, cx: s[0], cy: s[1], r: s[2], children: t.map(([r, i, o], l) => /* @__PURE__ */ n("stop", { offset: r, stopColor: i, stopOpacity: o ?? 1 }, l)) });
}
function ne({ x: e = 0, y: t = 0, tx: s = 0, ty: r = 0, r: i, className: o = "", children: l }) {
  return /* @__PURE__ */ n("g", { transform: `translate(${e} ${t})`, children: /* @__PURE__ */ n("g", { className: `nx-j ${o}`, style: { transform: `translate(${s}px, ${r}px) rotate(${i.toFixed(1)}deg)` }, children: l }) });
}
const U = (e, t, s) => `M${-t} 0A${t} ${t} 0 0 1 ${t} 0L${s} ${e}A${s} ${s} 0 0 1 ${-s} ${e}Z`;
function ce({ shape: e, fill: t, line: s, s: r = 1, fingers: i = 4 }) {
  const o = i === 4 ? 4.7 : 5.8, l = i === 4 ? [-5.6, -1.9, 1.9, 5.6] : [-5, 0, 5], a = { strokeLinecap: "round", fill: "none" }, c = l.slice(1).map((h, d) => (h + l[d]) / 2);
  return /* @__PURE__ */ u("g", { transform: `scale(${r})`, children: [
    e === "open" && /* @__PURE__ */ u(y, { children: [
      /* @__PURE__ */ n("path", { d: "M5.4 5.5Q11 7 12.6 12.5", stroke: t, strokeWidth: o + 0.3, ...a }),
      /* @__PURE__ */ n("path", { d: "M-5.2-2H5.2Q8.6 4 7.9 12Q0 15.5-7.9 12Q-8.6 4-5.2-2Z", fill: t }),
      l.map((h, d) => {
        const p = 20.5 - Math.abs(h) * 0.42 + (h < 0 ? 0 : 0.8);
        return /* @__PURE__ */ n("path", { d: `M${h} 10L${h * 1.42} ${p}`, stroke: t, strokeWidth: o, ...a }, d);
      }),
      c.map((h, d) => /* @__PURE__ */ n("path", { d: `M${h} 10.5L${h * 1.2} 15`, stroke: s, strokeWidth: "0.9", ...a }, d)),
      /* @__PURE__ */ n("path", { d: "M4.8 4Q1.6 6.4 2.4 10", stroke: s, strokeWidth: "0.9", opacity: "0.7", ...a })
    ] }),
    e === "relax" && /* @__PURE__ */ u(y, { children: [
      /* @__PURE__ */ n("path", { d: "M-5.2-2H5.2Q8.8 3 8 10.5Q7 18 0.5 18Q-6.6 18-7.6 10.5Q-8.4 3-5.2-2Z", fill: t }),
      c.map((h, d) => /* @__PURE__ */ n("path", { d: `M${h * 1.05} 11.5V16.4`, stroke: s, strokeWidth: "0.9", ...a }, d)),
      /* @__PURE__ */ n("path", { d: "M-6 3.5Q-9.6 7-7.6 11.6", stroke: t, strokeWidth: o, ...a }),
      /* @__PURE__ */ n("path", { d: "M-5 5Q-7 8.4-5 12", stroke: s, strokeWidth: "0.9", ...a })
    ] }),
    e === "point" && /* @__PURE__ */ u(y, { children: [
      /* @__PURE__ */ n("path", { d: "M-4.4 8V22.5", stroke: t, strokeWidth: o + 0.2, ...a }),
      /* @__PURE__ */ n("path", { d: "M-5.2-2H5.2Q8.8 3 8.2 9Q7.2 14.6 0.6 14.6Q-6.8 14.6-7.4 9Q-8.4 3-5.2-2Z", fill: t }),
      /* @__PURE__ */ n("path", { d: "M-1.8 9.5V14M1.8 9.8V14M5 9V12.6", stroke: s, strokeWidth: "0.9", ...a }),
      /* @__PURE__ */ n("path", { d: "M-4.5 5.5Q0 5.4 1.6 8.6", stroke: s, strokeWidth: "0.9", ...a })
    ] }),
    e === "thumb" && /* @__PURE__ */ u(y, { children: [
      /* @__PURE__ */ n("path", { d: "M-3.6 7L-4.6 21.5", stroke: t, strokeWidth: o + 1.2, ...a }),
      /* @__PURE__ */ n("path", { d: "M-5.6-1.5Q0-3.4 6.4-1Q10.4 2 9.6 8Q8.6 13.8 2 14Q-6.6 14-7.4 9Q-8.2 3-5.6-1.5Z", fill: t }),
      /* @__PURE__ */ n("path", { d: "M0.6 2.4H8.6M0.6 6H9.2M0.6 9.6H8.4", stroke: s, strokeWidth: "0.9", ...a })
    ] })
  ] });
}
const nn = {
  smile: [9.5, -1.5, 4.6, 5],
  grin: [11, -3, 0.5, 13.5],
  laugh: [12, -4.5, -2.5, 18],
  talk: [8.5, -1, -3, 11.5],
  flat: [6.5, 1, 0.4, 1],
  soft: [7.5, -0.4, 3.2, 3.8],
  sad: [6, 2.4, -0.8, -0.2],
  skew: [7, 1.6, -0.6, 0.2],
  oh: [4.4, 1, -5.4, 7.4]
};
function se({ shape: e, y: t, x: s = 0, line: r = "#7a2f35", s: i = 1, teeth: o = !0 }) {
  const [l, a, c, h] = nn[e], d = l * 0.55, p = (g, M, A) => `C${-M} ${A} ${M} ${A} ${g} ${a}`, f = h - c > 3, m = l * 0.84;
  return /* @__PURE__ */ n("g", { transform: `translate(${s} ${t}) scale(${i}) rotate(${e === "skew" ? -9 : 0})`, children: /* @__PURE__ */ u("g", { className: `nx-mouth${e === "talk" ? " nx-mouth--talk" : ""}`, children: [
    /* @__PURE__ */ n("path", { className: "nx-morph", d: `M${-l} ${a}${p(l, d, c)}C${d} ${h} ${-d} ${h} ${-l} ${a}Z`, fill: f ? "#5c1f2b" : r, stroke: r, strokeWidth: f ? 1.4 : 2.3, strokeLinejoin: "round", strokeLinecap: "round" }),
    f && /* @__PURE__ */ n("path", { d: `M${-l * 0.5} ${a + (h - a) * 0.6}Q0 ${a + (h - a) * 0.34} ${l * 0.5} ${a + (h - a) * 0.6}Q0 ${a + (h - a) * 0.88} ${-l * 0.5} ${a + (h - a) * 0.6}Z`, fill: "#e4717a" }),
    f && o && e !== "oh" && /* @__PURE__ */ n("path", { d: `M${-m} ${a + 0.6}C${-d} ${c + 0.7} ${d} ${c + 0.7} ${m} ${a + 0.6}C${d} ${c + 5.4} ${-d} ${c + 5.4} ${-m} ${a + 0.6}Z`, fill: "#fff" })
  ] }) });
}
function ae({ c: e, x: t, y: s, side: r, e: i }) {
  const o = e.pose.face, l = o.eyes === "wink" ? r === 1 ? "happy" : "open" : o.eyes, a = i.line ?? "#2a1c22", { rx: c, ry: h } = i, d = i.ir ?? c * 0.72, p = `eye${r}`, f = -h + o.lid * h * 1.9;
  if (l !== "open") {
    const m = l === "happy" ? -1 : 1;
    return /* @__PURE__ */ u("g", { transform: `translate(${t} ${s + 1})`, children: [
      /* @__PURE__ */ n("path", { d: `M${-c} ${-m * 2.6}Q0 ${m * h * 0.85} ${c} ${-m * 2.6}`, fill: "none", stroke: a, strokeWidth: "2.8", strokeLinecap: "round" }),
      i.lashes && /* @__PURE__ */ n("path", { d: `M${r * c} ${-m * 2.6}l${r * 3.4} ${m === 1 ? 1.4 : -1.6}`, stroke: a, strokeWidth: "2", strokeLinecap: "round" })
    ] });
  }
  return /* @__PURE__ */ n("g", { transform: `translate(${t} ${s})`, children: /* @__PURE__ */ u("g", { className: "nx-blink", children: [
    /* @__PURE__ */ n("clipPath", { id: e.id(p), children: /* @__PURE__ */ n("ellipse", { rx: c, ry: h }) }),
    /* @__PURE__ */ u("g", { clipPath: e.url(p), children: [
      /* @__PURE__ */ n("ellipse", { rx: c, ry: h, fill: "#fff" }),
      /* @__PURE__ */ n("ellipse", { rx: c, ry: h * 0.5, cy: -h * 0.8, fill: "#8b93b5", opacity: "0.28" }),
      /* @__PURE__ */ u("g", { className: "nx-j nx-gaze", style: { transform: `translate(calc(${o.gaze[0]}px + var(--nx-gx, 0) * 1px), calc(${o.gaze[1]}px + var(--nx-gy, 0) * 1px))` }, children: [
        /* @__PURE__ */ n("circle", { r: d, fill: i.iris }),
        /* @__PURE__ */ n("circle", { r: d, cy: d * 0.35, fill: C(i.iris, 0.35), opacity: "0.55", transform: "scale(.72)" }),
        /* @__PURE__ */ n("circle", { r: d * 0.55, fill: "#150d14" }),
        /* @__PURE__ */ n("circle", { cx: -d * 0.34, cy: -d * 0.42, r: d * 0.32, fill: "#fff" }),
        /* @__PURE__ */ n("circle", { cx: d * 0.38, cy: d * 0.4, r: d * 0.15, fill: "#fff", opacity: "0.8" })
      ] }),
      /* @__PURE__ */ n("g", { className: "nx-j", style: { transform: `translate(0px, ${(o.lid * h * 1.9).toFixed(1)}px)` }, children: /* @__PURE__ */ n("path", { d: `M${-c - 3} ${-h * 3}H${c + 3}V${-h * 0.45}Q0 ${-h * 1.55} ${-c - 3} ${-h * 0.45}Z`, fill: i.lid }) })
    ] }),
    /* @__PURE__ */ n("path", { d: `M${-c - 0.4} ${f * 0.42}Q0 ${f * 1.6 + (o.lid > 0.15 ? 2 : 0)} ${c + 0.4} ${f * 0.42}`, fill: "none", stroke: a, strokeWidth: "2.5", strokeLinecap: "round" }),
    i.lashes && /* @__PURE__ */ n("path", { d: `M${r * c} ${f * 0.42}q${r * 2.4}-.4 ${r * 4}-3.4`, fill: "none", stroke: a, strokeWidth: "2.1", strokeLinecap: "round" })
  ] }) });
}
function W({ c: e, x: t, y: s, side: r, color: i, w: o = 9, h: l = 3 }) {
  const [a, c] = r === 1 ? e.pose.face.browR : e.pose.face.browL;
  return /* @__PURE__ */ n(ne, { x: t, y: s, ty: a, r: r * (c + 5), children: /* @__PURE__ */ n("path", { d: `M${-r * o} 1.4Q${-r * o * 0.2} ${-l - 1.6} ${r * o} 0.8Q${-r * o * 0.1} ${-l * 0.2} ${-r * o} ${1.4 + l * 0.75}Z`, fill: i, stroke: i, strokeWidth: "1", strokeLinejoin: "round" }) });
}
const sn = [
  [-78, 40, "#ff6f91", 0],
  [-60, 12, "#ffc93c", 1],
  [-34, -4, "#5fd4ff", 2],
  [0, -10, "#8f6bff", 0],
  [32, -4, "#3fcf8e", 1],
  [60, 10, "#ff9f43", 2],
  [80, 42, "#5fd4ff", 1],
  [-92, 78, "#3fcf8e", 2],
  [94, 80, "#ff6f91", 0]
];
function rn({ fx: e, hw: t, ear: s, sx: r, sy: i, color: o, cue: l = {}, maxX: a }) {
  if (!e) return null;
  const c = l.side ?? 1, h = Math.min(t + 19 + (l.dx ?? 0), a ?? 1 / 0), d = s - 38 + (l.dy ?? 0) + (a ? 5 : 0);
  switch (e) {
    case "dots":
      return /* @__PURE__ */ u("g", { transform: `translate(${c === 1 ? h - (a ? 14 : 4) : -h - (a ? 11 : 25)} ${d + 2}) scale(.86)`, className: "nx-fx nx-fx--dots", children: [
        /* @__PURE__ */ n("circle", { r: "3", cx: c === 1 ? -3 : 31, cy: "11", fill: "#fff", stroke: o, strokeWidth: "1.6" }),
        /* @__PURE__ */ n("path", { d: "M4-14H24A9 9 0 0 1 24 4H4A9 9 0 0 1 4-14Z", fill: "#fff", stroke: o, strokeWidth: "1.8" }),
        [5, 14, 23].map((p) => /* @__PURE__ */ n("circle", { className: "nx-dot", cx: p, cy: "-5", r: "2.5", fill: o }, p))
      ] });
    case "question":
      return /* @__PURE__ */ u("g", { transform: `translate(${c * (h + 5)} ${d - 4})`, className: "nx-fx nx-fx--bob", children: [
        /* @__PURE__ */ n("circle", { r: "13", fill: "#fff", stroke: o, strokeWidth: "1.8" }),
        /* @__PURE__ */ n("path", { d: "M-4-3.6Q-3.8-7.6 0.2-7.6Q4.4-7.4 4.2-3.6Q4-1.2 1.6 0Q0.2 0.8 0.2 2.8", fill: "none", stroke: o, strokeWidth: "2.8", strokeLinecap: "round" }),
        /* @__PURE__ */ n("circle", { cx: "0.2", cy: "7", r: "1.8", fill: o })
      ] });
    case "check":
      return /* @__PURE__ */ n("g", { transform: `translate(${-h - 2} ${d + 4})`, className: "nx-fx nx-fx--pop", children: /* @__PURE__ */ u("g", { className: "nx-pop", children: [
        /* @__PURE__ */ n("circle", { r: "14", fill: "#25b26b", stroke: "#fff", strokeWidth: "2.4" }),
        /* @__PURE__ */ n("path", { d: "M-6 0.4L-1.6 5L6.4-4.4", fill: "none", stroke: "#fff", strokeWidth: "3.4", strokeLinecap: "round", strokeLinejoin: "round" })
      ] }) });
    case "heart":
      return /* @__PURE__ */ n("g", { transform: `translate(${c === 1 ? h + 3 : -h - (a ? 1 : 10)} ${d - 2})`, className: "nx-fx nx-fx--bob", children: /* @__PURE__ */ n("path", { d: "M0 9C-14-1-10-11-4.6-11Q-1-11 0-7Q1-11 4.6-11C10-11 14-1 0 9Z", fill: "#ff6b81", stroke: "#fff", strokeWidth: "1.8" }) });
    case "sparkles":
      return /* @__PURE__ */ n("g", { className: "nx-fx", children: [[-h, d + 8, 1], [h + 2, d + 2, 1.25], [h + 14, d + 30, 0.7], [-h - 12, d + 34, 0.7]].map(([p, f, m], g) => /* @__PURE__ */ n("g", { transform: `translate(${p} ${f}) scale(${m})`, children: /* @__PURE__ */ n("path", { className: `nx-twinkle nx-d${g % 3}`, d: "M0-9Q1.4-1.4 9 0Q1.4 1.4 0 9Q-1.4 1.4-9 0Q-1.4-1.4 0-9Z", fill: "#ffc53d", stroke: "#fff", strokeWidth: "1" }) }, g)) });
    case "soundwave":
      return /* @__PURE__ */ u("g", { transform: `translate(${c * (h + 6)} ${s - 6}) scale(${c} 1)`, className: "nx-fx", fill: "none", stroke: o, strokeWidth: "2.6", strokeLinecap: "round", children: [
        /* @__PURE__ */ n("path", { className: "nx-wave nx-d0", d: "M0-7Q5 0 0 7" }),
        /* @__PURE__ */ n("path", { className: "nx-wave nx-d1", d: "M7-12Q15 0 7 12" })
      ] });
    case "spinner":
      return /* @__PURE__ */ u("g", { transform: `translate(${r + 38} ${i - 8})`, className: "nx-fx", children: [
        /* @__PURE__ */ n("circle", { r: "13", fill: "#fff", opacity: "0.92" }),
        /* @__PURE__ */ n("circle", { r: "13", fill: "none", stroke: o, strokeWidth: "3.4", opacity: "0.2" }),
        /* @__PURE__ */ n("g", { className: "nx-spin", children: /* @__PURE__ */ n("path", { d: "M0-13A13 13 0 0 1 13 0", fill: "none", stroke: o, strokeWidth: "3.8", strokeLinecap: "round" }) })
      ] });
    case "confetti":
      return /* @__PURE__ */ n("g", { className: "nx-fx", children: sn.map(([p, f, m, g], M) => /* @__PURE__ */ n("g", { transform: `translate(${p} ${f + 18}) rotate(${M * 37})`, children: /* @__PURE__ */ n("g", { className: `nx-confetti nx-d${g}`, children: M % 3 === 0 ? /* @__PURE__ */ n("circle", { r: "3.6", fill: m }) : M % 3 === 1 ? /* @__PURE__ */ n("rect", { x: "-3", y: "-4.6", width: "6", height: "9.2", rx: "1.4", fill: m }) : /* @__PURE__ */ n("path", { d: "M-5 3Q-2-5 1 0T6-2", fill: "none", stroke: m, strokeWidth: "2.8", strokeLinecap: "round" }) }) }, M)) });
  }
}
function on({ prop: e }) {
  return e !== "magnifier" ? null : /* @__PURE__ */ u("g", { transform: "translate(-1 10)", children: [
    /* @__PURE__ */ n("path", { d: "M0-14V12", stroke: "#3a3f52", strokeWidth: "5.4", strokeLinecap: "round" }),
    /* @__PURE__ */ n("circle", { cy: "26", r: "14", fill: "#d9f1ff", opacity: "0.35" }),
    /* @__PURE__ */ n("circle", { cy: "26", r: "14", fill: "none", stroke: "#3a3f52", strokeWidth: "4" }),
    /* @__PURE__ */ n("path", { d: "M8.6 27A8.6 8.6 0 0 1 2 34.4", stroke: "#fff", strokeWidth: "2.6", strokeLinecap: "round", fill: "none" })
  ] });
}
function an({ sx: e, sy: t, color: s }) {
  return /* @__PURE__ */ u("g", { transform: `translate(${e + 45} ${t - 32})`, className: "nx-fx nx-fx--bob", children: [
    /* @__PURE__ */ n("rect", { x: "-17", y: "-22", width: "34", height: "44", rx: "6", fill: "#fff", stroke: w(s, "#ffffff", 0.45), strokeWidth: "1.6" }),
    /* @__PURE__ */ n("rect", { x: "-12.5", y: "-17.5", width: "25", height: "20", rx: "3.6", fill: w(s, "#ffffff", 0.78) }),
    /* @__PURE__ */ n("path", { d: "M-5.6-9.6H5.6L6.8-.4H-6.8ZM-3-9.6V-11A3 3 0 0 1 3-11V-9.6", fill: s, stroke: s, strokeWidth: "1.2", strokeLinejoin: "round", fillRule: "evenodd" }),
    /* @__PURE__ */ n("rect", { x: "-12.5", y: "6.4", width: "17", height: "3", rx: "1.5", fill: w(s, "#ffffff", 0.35) }),
    /* @__PURE__ */ n("path", { d: "M-9.4 12.4l1.3 2.6 2.9.4-2.1 2 .5 2.9-2.6-1.4-2.6 1.4.5-2.9-2.1-2 2.9-.4zM.4 12.4l1.3 2.6 2.9.4-2.1 2 .5 2.9-2.6-1.4-2.6 1.4.5-2.9-2.1-2 2.9-.4z", fill: "#ffb52e" })
  ] });
}
const J = { sx: 33, sy: 142, l1: 35, l2: 33, hw: 37, ear: 79, chin: 117, neck: 118 }, qe = [-78, 2, 156], Ee = "#2a1c22";
function ge(e, t, s, r) {
  const i = e.p.skin;
  return /* @__PURE__ */ u(y, { children: [
    /* @__PURE__ */ n(S, { id: e.id("skin"), a: [0.1, 0, 0.9, 1], stops: [C(i, 0.16), i, w(i, "#b4523f", 0.2)] }),
    /* @__PURE__ */ n(S, { id: e.id("hair"), a: [0.15, 0, 0.8, 1], stops: [C(t, 0.22), t, b(t, 0.32)] }),
    /* @__PURE__ */ n(S, { id: e.id("top"), a: [0.1, 0, 0.85, 1], stops: [C(s, 0.14), s, b(s, 0.22)] }),
    /* @__PURE__ */ n(S, { id: e.id("sleeve"), a: [0, 0, 1, 0.2], stops: [b(s, 0.1), s, C(s, 0.1)] }),
    /* @__PURE__ */ n(X, { id: e.id("blush"), c: [0.5, 0.5, 0.5], stops: [[0, "#ef5f5f", 0.42], [1, "#ef5f5f", 0]] }),
    r
  ] });
}
const Tt = (e) => w(e.p.skin, "#8a3327", 0.42);
function ye({ c: e, face: t, blush: s = 1, ears: r = !0 }) {
  const i = Tt(e);
  return /* @__PURE__ */ u(y, { children: [
    r && [-1, 1].map((o) => /* @__PURE__ */ u("g", { transform: `translate(${o * 36} 81) scale(${o} 1)`, children: [
      /* @__PURE__ */ n("path", { d: "M-3-8Q6-12 7.4-3Q7.6 5 0 9Q-3 9-4 6Z", fill: e.url("skin") }),
      /* @__PURE__ */ n("path", { d: "M0-4.6Q4.4-5.4 3.8-0.6Q3.4 2.6 0.6 4", fill: "none", stroke: i, strokeWidth: "1.3", strokeLinecap: "round", opacity: "0.6" })
    ] }, o)),
    /* @__PURE__ */ n("path", { d: t, fill: e.url("skin") }),
    [-1, 1].map((o) => /* @__PURE__ */ n("ellipse", { cx: o * 22, cy: "93", rx: "9.5", ry: "7", fill: e.url("blush"), opacity: s }, o)),
    /* @__PURE__ */ n("path", { d: "M1.4 83.5Q5.6 90.4 1.6 91.4Q-0.8 91.9-2.4 90.8", fill: "none", stroke: i, strokeWidth: "1.9", strokeLinecap: "round" })
  ] });
}
const Dt = "M-35.5 66C-37 34 37 34 35.5 66C36 84 32 98 20 108.5C10 118 -10 118 -20 108.5C-32 98 -36 84 -35.5 66Z", Ht = "M-35.5 66C-37 32 37 32 35.5 66C36 84 34.5 99 23.5 109C13 118.5 -13 118.5 -23.5 109C-34.5 99 -36 84 -35.5 66Z";
function ke({ c: e, w: t = 10.5 }) {
  return /* @__PURE__ */ u(y, { children: [
    /* @__PURE__ */ n("path", { d: `M${-t} 104V126Q0 138 ${t} 126V104Z`, fill: w(e.p.skin, "#a8483a", 0.14) }),
    /* @__PURE__ */ n("path", { d: `M${-t} 114Q0 125 ${t} 114V119.5Q0 130 ${-t} 119.5Z`, fill: "#7c2c2a", opacity: "0.22" })
  ] });
}
function xe({ c: e, e: t, y: s = 78, gap: r = 15.4 }) {
  const i = { ...t, lid: w(e.p.skin, "#a8483a", 0.12) };
  return /* @__PURE__ */ u(y, { children: [
    /* @__PURE__ */ n(ae, { c: e, x: -r, y: s, side: -1, e: i }),
    /* @__PURE__ */ n(ae, { c: e, x: r, y: s, side: 1, e: i })
  ] });
}
function Fe({ c: e, color: t, shoes: s, w: r = 29 }) {
  return /* @__PURE__ */ u(y, { children: [
    s,
    /* @__PURE__ */ n("path", { d: `M${-r} 196L${-r + 2.6} 277H-6.6L-1 220H1L6.6 277H${r - 2.6}L${r} 196Z`, fill: t }),
    /* @__PURE__ */ n("path", { d: `M3 220L8 277H${r - 2.6}L${r} 196H12Z`, fill: "#0b0f24", opacity: "0.14" }),
    /* @__PURE__ */ n("path", { d: "M0 206V221", stroke: "#0b0f24", strokeWidth: "1.2", opacity: "0.35" })
  ] });
}
function Ie({ color: e, sole: t, h: s = 11 }) {
  return /* @__PURE__ */ n(y, { children: [-1, 1].map((r) => /* @__PURE__ */ u("g", { transform: `translate(${r * 17} 276) scale(${r} 1)`, children: [
    /* @__PURE__ */ n("path", { d: `M-9-3H9Q17 1 18.4 ${s - 2}H-10.6Q-11 3-9-3Z`, fill: e }),
    /* @__PURE__ */ n("path", { d: `M-11 ${s - 3}H18.6Q19.4 ${s + 1.4} 16.6 ${s + 1.4}H-9.6Q-11.6 ${s + 1}-11 ${s - 3}Z`, fill: t })
  ] }, r)) });
}
const Me = (e, t, s = 0.94) => /* @__PURE__ */ n(ce, { shape: t, fill: w(e.p.skin, "#ffffff", 0.05), line: Tt(e), s }), ln = "M-13 124C-24 128-41 129-43 145C-43 164-34 176-32 206Q0 211 32 206C34 176 43 164 43 145C41 129 24 128 13 124Z", ut = "#3a2a24", cn = {
  m: J,
  bust: qe,
  backdrop: ["#eef3fa", "#c9d7ea"],
  tempo: { move: 460, ease: "cubic-bezier(.3,1.08,.5,1)", breathe: 4200 },
  poses: (e) => ({
    // Hands folded in front: composed and formal.
    idle: { R: { x: 5, y: e.sy + 45, h: 66, hand: "relax" }, L: { x: 5, y: e.sy + 49, h: 66, hand: "relax" } },
    greeting: { R: { x: e.sx + 23, y: e.sy - 20, h: -172, hand: "open" }, head: { r: 3 }, face: { mouth: "smile" } },
    celebrating: { L: { x: e.sx - 22, y: e.sy + 26, h: 150, hand: "relax" }, R: { x: e.sx + 20, y: e.sy - 40, h: 178, hand: "thumb" } }
  }),
  defs: (e) => ge(e, e.p.hair ?? ut, e.p.primary),
  legs: (e) => /* @__PURE__ */ n(Fe, { c: e, color: b(e.p.primary, 0.16), shoes: /* @__PURE__ */ n(Ie, { color: "#4a2c20", sole: "#26140f" }) }),
  torso: (e) => {
    const t = C(e.p.primary, 0.16);
    return /* @__PURE__ */ u(y, { children: [
      /* @__PURE__ */ n("path", { d: ln, fill: e.url("top") }),
      /* @__PURE__ */ n("path", { d: "M-13 123L-15 130L0 180L15 130L13 123Z", fill: "#fff" }),
      /* @__PURE__ */ n("path", { d: "M-13 123L-15 130L-9 150L0 134L9 150L15 130L13 123L0 136Z", fill: "#dfe6f0" }),
      /* @__PURE__ */ n("path", { d: "M-4.4 136H4.4L3 143L6 168L0 177L-6 168L-3 143Z", fill: e.p.accent }),
      /* @__PURE__ */ n("path", { d: "M-4.4 136H4.4L3 143H-3Z", fill: b(e.p.accent, 0.22) }),
      /* @__PURE__ */ n("path", { d: "M-5 158L5.4 151M-5.6 166L6 158.6", stroke: "#fff", strokeWidth: "1.3", opacity: "0.5" }),
      /* @__PURE__ */ n(ke, { c: e }),
      /* @__PURE__ */ n("path", { d: "M-13 121L-16 131L-7.4 141L0 134.5L-11 124Z", fill: "#fff" }),
      /* @__PURE__ */ n("path", { d: "M13 121L16 131L7.4 141L0 134.5L11 124Z", fill: "#f3f6fb" }),
      /* @__PURE__ */ n("path", { d: "M-15 125L-25 130L-29 146L-21 148L-24 153L0 184L-15.5 131Z", fill: t }),
      /* @__PURE__ */ n("path", { d: "M15 125L25 130L29 146L21 148L24 153L0 184L15.5 131Z", fill: w(t, e.p.primary, 0.35) }),
      /* @__PURE__ */ n("path", { d: "M0 183V207", stroke: "#0b0f24", strokeWidth: "1.3", opacity: "0.4" }),
      /* @__PURE__ */ n("circle", { cx: "4", cy: "190", r: "1.9", fill: e.p.accent }),
      /* @__PURE__ */ n("path", { d: "M19 158L29 156L28.4 160.4L19.4 162Z", fill: "#fff" })
    ] });
  },
  head: (e) => {
    const t = e.p.hair ?? ut;
    return /* @__PURE__ */ u(y, { children: [
      /* @__PURE__ */ n("path", { d: "M-37 78C-46 44-34 16 0 16C34 16 46 44 37 78Z", fill: b(t, 0.3) }),
      /* @__PURE__ */ n(ye, { c: e, face: Ht, blush: 0.5 }),
      /* @__PURE__ */ n("path", { d: "M-35 88C-33 100-29 106-22.5 110C-12 119 12 119 22.5 110C29 106 33 100 35 88C31 98 24 101 17 98.5C9 94.5-9 94.5-17 98.5C-24 101-31 98-35 88Z", fill: t, opacity: "0.13" }),
      /* @__PURE__ */ n(se, { shape: e.pose.face.mouth, y: 103, line: "#6d2c2a" }),
      /* @__PURE__ */ n(xe, { c: e, e: { rx: 7.6, ry: 8, iris: "#5a3b22", line: Ee } }),
      /* @__PURE__ */ n(W, { c: e, x: -15.6, y: 63.5, side: -1, color: b(t, 0.15), w: 9.6, h: 3.6 }),
      /* @__PURE__ */ n(W, { c: e, x: 15.6, y: 63.5, side: 1, color: b(t, 0.15), w: 9.6, h: 3.6 }),
      /* @__PURE__ */ u("g", { fill: "#ffffff", fillOpacity: "0.1", stroke: "#20283c", strokeWidth: "2.5", children: [
        /* @__PURE__ */ n("rect", { x: "-28.4", y: "67.6", width: "24.6", height: "21.4", rx: "8" }),
        /* @__PURE__ */ n("rect", { x: "3.8", y: "67.6", width: "24.6", height: "21.4", rx: "8" }),
        /* @__PURE__ */ n("path", { d: "M-3.8 75.4Q0 72.6 3.8 75.4M-28.4 74L-36 72M28.4 74L36 72", fill: "none", strokeLinecap: "round" })
      ] }),
      /* @__PURE__ */ n("path", { d: "M-37.6 78C-43 58-41 44-36 36C-34 20-12 7 12 11C34 14 44 34 40 56C39.6 66 38.6 72 37.4 78C35.8 70 35.4 62 33 55C31 48 28 44 25 41C10 46-10 46-22 38C-24 48-32 52-34 60C-35.6 66-36 72-37.6 78Z", fill: e.url("hair") }),
      /* @__PURE__ */ n("path", { d: "M-22 38C-10 46 10 46 25 41C34 34 30 22 16 18C0 14-18 20-22 38Z", fill: C(t, 0.06) }),
      /* @__PURE__ */ n("path", { d: "M-15 35C-9 24 4 20 18 24M-6 39.5C2 31 12 28 24 32", fill: "none", stroke: C(t, 0.36), strokeWidth: "1.8", strokeLinecap: "round", opacity: "0.65" })
    ] });
  },
  upperArm: (e) => /* @__PURE__ */ n("path", { d: U(J.l1, 11, 9.4), fill: e.url("sleeve") }),
  foreArm: (e) => /* @__PURE__ */ u(y, { children: [
    /* @__PURE__ */ n("path", { d: "M-7.6 28H7.6V35H-7.6Z", fill: "#fff" }),
    /* @__PURE__ */ n("path", { d: "M-9.4 0A9.4 9.4 0 0 1 9.4 0L8.4 30Q0 32.6-8.4 30Z", fill: e.url("sleeve") }),
    /* @__PURE__ */ n("path", { d: "M-8.4 28.6Q0 31.4 8.4 28.6", fill: "none", stroke: "#0b0f24", strokeWidth: "1", opacity: "0.3" })
  ] }),
  hand: (e, t) => Me(e, t, 1)
}, De = "#b4532a", hn = {
  m: { ...J, sx: 31 },
  cue: { side: -1 },
  bust: qe,
  backdrop: ["#fff1ee", "#ffd0cf"],
  tempo: { move: 400, ease: "cubic-bezier(.3,1.4,.5,1)", breathe: 3400 },
  poses: (e) => ({
    // One hand on the hip, the other loose: open and approachable.
    idle: { L: { x: e.sx - 3, y: e.sy + 47, h: 60, hand: "relax" }, head: { r: 2 } },
    // She steadies her headset instead of cupping an ear.
    listening: { R: { x: e.hw + 7, y: e.ear + 20, h: 168, hand: "relax" } },
    // Lean away from the cue, which sits on her left because of the ponytail.
    uncertain: { head: { x: 2, r: 10 } },
    empathy: { head: { x: 2, r: 9 } }
  }),
  defs: (e) => ge(e, e.p.hair ?? De, e.p.primary, /* @__PURE__ */ n(S, { id: e.id("denim"), stops: ["#5b83bd", "#41659c"] })),
  headBack: (e) => {
    const t = e.p.hair ?? De;
    return /* @__PURE__ */ n("g", { transform: "translate(24 30)", children: /* @__PURE__ */ u("g", { className: "nx-sway", children: [
      /* @__PURE__ */ n("path", { d: "M-6-8C16-26 44-14 46 16C48 44 34 58 40 80C22 78 12 62 14 42C15 26 8 18-6 12Z", fill: e.url("hair") }),
      /* @__PURE__ */ n("path", { d: "M10-8C28-10 36 6 34 24C32 42 26 52 29 68", fill: "none", stroke: C(t, 0.34), strokeWidth: "2.4", strokeLinecap: "round", opacity: "0.6" }),
      /* @__PURE__ */ n("path", { d: "M4-2C18 2 24 14 22 30C21 44 20 52 24 62", fill: "none", stroke: b(t, 0.35), strokeWidth: "1.8", strokeLinecap: "round", opacity: "0.45" })
    ] }) });
  },
  legs: (e) => /* @__PURE__ */ n(Fe, { c: e, color: e.url("denim"), shoes: /* @__PURE__ */ n(Ie, { color: "#fff", sole: e.p.accent }), w: 28 }),
  torso: (e) => /* @__PURE__ */ u(y, { children: [
    /* @__PURE__ */ n("path", { d: "M-12 124C-22 128-38 129-40 145C-40 164-31 176-30 204Q0 209 30 204C31 176 40 164 40 145C38 129 22 128 12 124Z", fill: "#fff" }),
    /* @__PURE__ */ n(ke, { c: e, w: 9.4 }),
    /* @__PURE__ */ n("path", { d: "M-13 124Q0 142 13 124", fill: "none", stroke: "#e8dfe4", strokeWidth: "2.6" }),
    /* @__PURE__ */ n("path", { d: "M-14 124C-24 128-38 129-40 145C-40 164-32 176-31 208Q-20 211-10 209C-7 186-6 160-14 124Z", fill: e.url("top") }),
    /* @__PURE__ */ n("path", { d: "M14 124C24 128 38 129 40 145C40 164 32 176 31 208Q20 211 10 209C7 186 6 160 14 124Z", fill: e.url("top") }),
    /* @__PURE__ */ n("path", { d: "M-14 124C-6 160-7 186-10 209M14 124C6 160 7 186 10 209", fill: "none", stroke: b(e.p.primary, 0.24), strokeWidth: "1.6" }),
    /* @__PURE__ */ n("path", { d: "M-27 186H-15M15 186H27", stroke: b(e.p.primary, 0.26), strokeWidth: "1.6", strokeLinecap: "round" }),
    /* @__PURE__ */ n("rect", { x: "15", y: "154", width: "13", height: "8", rx: "2.4", fill: "#fff" }),
    /* @__PURE__ */ n("path", { d: "M17.6 157H25.4M17.6 159.6H22.6", stroke: e.p.primary, strokeWidth: "1.2", strokeLinecap: "round" })
  ] }),
  head: (e) => {
    const t = e.p.hair ?? De;
    return /* @__PURE__ */ u(y, { children: [
      /* @__PURE__ */ n("path", { d: "M-38 84C-46 44-34 17 0 17C34 17 46 44 38 84Z", fill: b(t, 0.28) }),
      /* @__PURE__ */ n(ye, { c: e, face: Dt, blush: 1.2 }),
      /* @__PURE__ */ n("g", { fill: w(e.p.skin, "#a4482a", 0.45), opacity: "0.75", children: [[-24, 88], [-19.6, 90.4], [-15.6, 87.6], [24, 88], [19.6, 90.4], [15.6, 87.6]].map(([s, r]) => /* @__PURE__ */ n("circle", { cx: s, cy: r, r: "0.95" }, s)) }),
      /* @__PURE__ */ n(se, { shape: e.pose.face.mouth, y: 102, line: "#a63a44" }),
      /* @__PURE__ */ n(xe, { c: e, e: { rx: 8.4, ry: 9.4, iris: "#3f8f6b", line: Ee, lashes: !0 } }),
      /* @__PURE__ */ n(W, { c: e, x: -15.4, y: 62, side: -1, color: b(t, 0.22), w: 8.6, h: 2.4 }),
      /* @__PURE__ */ n(W, { c: e, x: 15.4, y: 62, side: 1, color: b(t, 0.22), w: 8.6, h: 2.4 }),
      /* @__PURE__ */ n("path", { d: "M-38 86C-45 60-42 36-28 24C-12 9 18 8 32 25C43 38 44 62 38 86C36 74 36 62 31 53C22 48 8 42-4 30C-12 42-26 48-31 54C-36 64-35 76-38 86Z", fill: e.url("hair") }),
      /* @__PURE__ */ n("path", { d: "M-4 30C-14 40-26 46-31 54M-4 30C8 42 22 48 31 53", fill: "none", stroke: b(t, 0.35), strokeWidth: "1.4", opacity: "0.5" }),
      /* @__PURE__ */ n("path", { d: "M-32 44C-28 32-20 24-10 20M12 21C22 25 30 34 33 44", fill: "none", stroke: C(t, 0.42), strokeWidth: "2.4", strokeLinecap: "round", opacity: "0.6" }),
      /* @__PURE__ */ n("path", { d: "M-40 76C-44 26-22 11 0 11C22 11 44 26 40 76", fill: "none", stroke: "#333a4d", strokeWidth: "4.6", strokeLinecap: "round" }),
      /* @__PURE__ */ n("path", { d: "M-35 40C-28 22-14 14 2 13.6", fill: "none", stroke: "#7b859e", strokeWidth: "1.5", strokeLinecap: "round" }),
      [-1, 1].map((s) => /* @__PURE__ */ u("g", { transform: `translate(${s * 39.5} 81)`, children: [
        /* @__PURE__ */ n("rect", { x: "-6.4", y: "-11.5", width: "12.8", height: "23", rx: "6.2", fill: "#333a4d" }),
        /* @__PURE__ */ n("rect", { x: "-3.4", y: "-8", width: "6.8", height: "16", rx: "3.4", fill: e.p.primary })
      ] }, s)),
      /* @__PURE__ */ n("path", { d: "M-39 92C-37 106-28 112-16 110.6", fill: "none", stroke: "#333a4d", strokeWidth: "2.6", strokeLinecap: "round" }),
      /* @__PURE__ */ n("rect", { x: "-19.4", y: "107", width: "9.6", height: "6.4", rx: "3.2", fill: "#333a4d", transform: "rotate(-6 -14 110)" })
    ] });
  },
  upperArm: (e) => /* @__PURE__ */ n("path", { d: U(J.l1, 10, 8.4), fill: e.url("sleeve") }),
  foreArm: (e) => /* @__PURE__ */ u(y, { children: [
    /* @__PURE__ */ n("path", { d: "M-8.4 0A8.4 8.4 0 0 1 8.4 0L7.4 32Q0 34.6-7.4 32Z", fill: e.url("sleeve") }),
    /* @__PURE__ */ n("path", { d: "M-7.7 26.6Q0 29.4 7.7 26.6L7.3 33Q0 35.6-7.3 33Z", fill: b(e.p.primary, 0.14) })
  ] }),
  hand: (e, t) => Me(e, t)
}, pt = "#231a20", dn = {
  m: { ...J, sx: 28, hw: 36 },
  bust: [-83, -10, 166],
  full: [-162, -28, 324],
  backdrop: ["#faf5ea", "#e2d1b0"],
  cue: { dy: 6 },
  // Slow and unhurried, with no overshoot.
  tempo: { move: 620, ease: "cubic-bezier(.4,0,.2,1)", breathe: 4600 },
  poses: (e) => ({
    idle: {
      L: { x: 4, y: e.sy + 37, h: 74, hand: "relax" },
      R: { x: e.sx + 17, y: e.sy + 60, h: -22, hand: "relax" },
      head: { r: -3 },
      face: { lid: 0.24 }
    },
    greeting: { R: { x: e.sx + 24, y: e.sy - 24, h: -170, hand: "open" }, head: { r: -4 }, face: { mouth: "smile", lid: 0.16 } },
    speaking: { face: { lid: 0.18 } },
    celebrating: { face: { mouth: "grin" } }
  }),
  defs: (e) => ge(e, e.p.hair ?? pt, e.p.primary, /* @__PURE__ */ n(S, { id: e.id("gold"), a: [0, 0, 1, 1], stops: [C(e.p.accent, 0.45), e.p.accent, b(e.p.accent, 0.25)] })),
  legs: (e) => {
    const t = w(e.p.skin, "#a8483a", 0.12);
    return /* @__PURE__ */ u(y, { children: [
      [-1, 1].map((s) => /* @__PURE__ */ u("g", { transform: `translate(${s * 10} 0) scale(${s} 1)`, children: [
        /* @__PURE__ */ n("path", { d: "M-6.6 240L-4 277H4.6L7 240Z", fill: t }),
        /* @__PURE__ */ n("path", { d: "M-5.4 272Q0 276 5.6 271Q10 280 17 284.5Q17.6 287 14.6 287H7Q1 283-2.4 281L-3.2 287H-5.6Z", fill: "#1b161d" })
      ] }, s)),
      /* @__PURE__ */ n("path", { d: "M-25 184C-34 206-42 236-45 259Q-22 268 0 263Q24 268 45 259C42 236 34 206 25 184Z", fill: e.url("top") }),
      /* @__PURE__ */ n("path", { d: "M6 190C16 212 20 240 17 264.5Q32 264 45 259C42 236 34 206 25 184Z", fill: "#000", opacity: "0.2" }),
      /* @__PURE__ */ n("path", { d: "M6 190C16 212 20 240 17 264.5", fill: "none", stroke: C(e.p.primary, 0.3), strokeWidth: "1.5", opacity: "0.7" }),
      /* @__PURE__ */ n("path", { d: "M-17 204C-23 224-27 242-28 257M-5 206C-8 226-9 244-9 258", fill: "none", stroke: C(e.p.primary, 0.25), strokeWidth: "1.5", strokeLinecap: "round", opacity: "0.4" })
    ] });
  },
  torso: (e) => /* @__PURE__ */ u(y, { children: [
    /* @__PURE__ */ n("path", { d: "M-11 122C-20 128-34 129-37 143C-36 160-25 170-24 188Q0 193 24 188C25 170 36 160 37 143C34 129 20 128 11 122Z", fill: e.url("top") }),
    /* @__PURE__ */ n("path", { d: "M-15 124L2 166L15 124L9 118H-9Z", fill: w(e.p.skin, "#ffffff", 0.06) }),
    /* @__PURE__ */ n(ke, { c: e, w: 9 }),
    /* @__PURE__ */ n("path", { d: "M-17 124L4 172L25 186L-6 187Z", fill: C(e.p.primary, 0.07) }),
    /* @__PURE__ */ n("path", { d: "M-17 124L3 170M17 124L3 164", fill: "none", stroke: C(e.p.primary, 0.3), strokeWidth: "1.8", strokeLinecap: "round" }),
    /* @__PURE__ */ n("path", { d: "M-11 126Q0 146 11 126", fill: "none", stroke: e.url("gold"), strokeWidth: "1.8" }),
    /* @__PURE__ */ n("path", { d: "M0 134.6L3.4 139.6L0 145L-3.4 139.6Z", fill: e.url("gold") }),
    /* @__PURE__ */ n("path", { d: "M-24.4 182Q0 188 24.4 182L25.4 189.6Q0 195.6-25.4 189.6Z", fill: e.url("gold") })
  ] }),
  head: (e) => {
    const t = e.p.hair ?? pt;
    return /* @__PURE__ */ u(y, { children: [
      /* @__PURE__ */ n("circle", { cx: "1", cy: "8", r: "16.5", fill: e.url("hair") }),
      /* @__PURE__ */ n("path", { d: "M-10 4C-6-6 8-8 14 2M-12 12C-4 2 8 2 15 10", fill: "none", stroke: C(t, 0.38), strokeWidth: "1.8", strokeLinecap: "round", opacity: "0.6" }),
      /* @__PURE__ */ n("path", { d: "M-12 20Q1 26 14 20", fill: "none", stroke: e.url("gold"), strokeWidth: "4", strokeLinecap: "round" }),
      /* @__PURE__ */ n("path", { d: "M-37 80C-44 42-32 18 0 18C32 18 44 42 37 80Z", fill: t }),
      /* @__PURE__ */ n(ye, { c: e, face: "M-34.5 66C-36 34 36 34 34.5 66C35 83 31 96 18.5 108.5C9 118.6-9 118.6-18.5 108.5C-31 96-35 83-34.5 66Z", blush: 0.8 }),
      /* @__PURE__ */ n(se, { shape: e.pose.face.mouth, y: 102.5, line: "#8c2440", s: 0.96 }),
      /* @__PURE__ */ n(xe, { c: e, e: { rx: 8.4, ry: 8.4, iris: "#6b4423", line: "#170f14", lashes: !0 } }),
      /* @__PURE__ */ n(W, { c: e, x: -15.4, y: 62.5, side: -1, color: t, w: 9.4, h: 2.6 }),
      /* @__PURE__ */ n(W, { c: e, x: 15.4, y: 62.5, side: 1, color: t, w: 9.4, h: 2.6 }),
      /* @__PURE__ */ n("path", { d: "M0 30C-14 34-31 46-33.6 64C-34.6 72-36 78-38 82C-46 50-34 17 0 17C34 17 46 50 38 82C36 78 34.6 72 33.6 64C31 46 14 34 0 30Z", fill: e.url("hair") }),
      /* @__PURE__ */ n("path", { d: "M0 18V30", stroke: b(t, 0.5), strokeWidth: "1.2" }),
      /* @__PURE__ */ n("path", { d: "M-7 24C-22 28-34 42-36 58M7 24C22 28 34 42 36 58", fill: "none", stroke: C(t, 0.4), strokeWidth: "1.8", strokeLinecap: "round", opacity: "0.5" }),
      [-1, 1].map((s) => /* @__PURE__ */ u("g", { transform: `translate(${s * 39} 91)`, children: [
        /* @__PURE__ */ n("circle", { r: "2.2", fill: e.url("gold") }),
        /* @__PURE__ */ n("path", { d: "M0 3L4 11Q0 17-4 11Z", fill: e.url("gold") })
      ] }, s))
    ] });
  },
  upperArm: (e) => /* @__PURE__ */ n("path", { d: U(J.l1, 9.4, 7.6), fill: e.url("sleeve") }),
  foreArm: (e) => /* @__PURE__ */ u(y, { children: [
    /* @__PURE__ */ n("path", { d: "M-6 8L-5 34H5L6 8Z", fill: w(e.p.skin, "#ffffff", 0.03) }),
    /* @__PURE__ */ n("path", { d: "M-7.6 0A7.6 7.6 0 0 1 7.6 0L8 15Q0 17.6-8 15Z", fill: e.url("sleeve") }),
    /* @__PURE__ */ n("path", { d: "M-5.6 28.4Q0 30.6 5.6 28.4", fill: "none", stroke: e.url("gold"), strokeWidth: "2.8", strokeLinecap: "round" })
  ] }),
  hand: (e, t) => Me(e, t, 0.88)
}, mt = "#2c1a14", fn = {
  m: { ...J, sx: 38, l1: 34, l2: 32, hw: 38 },
  bust: [-80, 0, 160],
  backdrop: ["#fff3e2", "#ffcf9e"],
  cue: { dx: 8 },
  // Quick, with a big overshoot.
  tempo: { move: 330, ease: "cubic-bezier(.3,1.38,.5,1)", breathe: 2800 },
  poses: (e) => ({
    // Both fists on the hips.
    idle: { R: { x: e.sx - 5, y: e.sy + 48, h: 52, hand: "relax" }, L: { x: e.sx - 5, y: e.sy + 48, h: 52, hand: "relax" }, face: { mouth: "grin" } },
    greeting: { R: { x: e.sx + 34, y: e.sy - 44, h: -166, hand: "open" }, head: { r: 7 }, face: { mouth: "laugh" } },
    gesture: { R: { x: e.sx + 46, y: e.sy - 22, h: -115, hand: "point" }, face: { mouth: "laugh" } },
    happy: { face: { mouth: "laugh" } }
  }),
  defs: (e) => ge(e, e.p.hair ?? mt, "#fbf7f1", /* @__PURE__ */ n(S, { id: e.id("apron"), a: [0.1, 0, 0.8, 1], stops: [C(e.p.primary, 0.16), e.p.primary, b(e.p.primary, 0.18)] })),
  legs: (e) => /* @__PURE__ */ u(y, { children: [
    /* @__PURE__ */ n(Fe, { c: e, color: "#2f3546", shoes: /* @__PURE__ */ n(Ie, { color: "#23262f", sole: "#e9e4dc" }), w: 33 }),
    /* @__PURE__ */ n("path", { d: "M-34 194H34L36 242Q0 251-36 242Z", fill: e.url("apron") }),
    /* @__PURE__ */ n("path", { d: "M-18 212H18V226Q18 231 13 231H-13Q-18 231-18 226Z", fill: b(e.p.primary, 0.12) }),
    /* @__PURE__ */ n("path", { d: "M-18 212H18M0 212V231", stroke: C(e.p.primary, 0.45), strokeWidth: "1.5", strokeDasharray: "3 2.4" })
  ] }),
  torso: (e) => /* @__PURE__ */ u(y, { children: [
    /* @__PURE__ */ n("path", { d: "M-13 124C-26 128-46 129-49 146C-49 166-38 180-36 206Q0 211 36 206C38 180 49 166 49 146C46 129 26 128 13 124Z", fill: e.url("top") }),
    /* @__PURE__ */ n(ke, { c: e, w: 12 }),
    /* @__PURE__ */ n("path", { d: "M-22 128L-20 156M22 128L20 156", stroke: b(e.p.primary, 0.12), strokeWidth: "6" }),
    /* @__PURE__ */ n("path", { d: "M-24 154Q0 160 24 154C26 172 36 176 35.4 206H-35.4C-36 176-26 172-24 154Z", fill: e.url("apron") }),
    /* @__PURE__ */ n("path", { d: "M-23 157.6Q0 163.4 23 157.6", fill: "none", stroke: C(e.p.primary, 0.45), strokeWidth: "1.5", strokeDasharray: "3 2.4" }),
    /* @__PURE__ */ u("g", { stroke: "#fff", strokeWidth: "2.2", strokeLinecap: "round", fill: "none", children: [
      /* @__PURE__ */ n("path", { d: "M-5 171V188M-8.4 171V175.6Q-5 180-1.6 175.6V171" }),
      /* @__PURE__ */ n("path", { d: "M6 179V188" }),
      /* @__PURE__ */ n("ellipse", { cx: "6", cy: "174.6", rx: "2.6", ry: "3.8", fill: "#fff", stroke: "none" })
    ] }),
    /* @__PURE__ */ n("path", { d: "M-17 121Q0 137 17 121L20 129Q0 147-20 129Z", fill: e.p.accent }),
    /* @__PURE__ */ n("path", { d: "M-3 137L-13 154Q-3 156 0 143Q4 156 13 152L4 137Z", fill: b(e.p.accent, 0.16) }),
    /* @__PURE__ */ n("circle", { cx: "0", cy: "138.4", r: "4.6", fill: C(e.p.accent, 0.14) })
  ] }),
  head: (e) => {
    const t = e.p.hair ?? mt, s = [
      [-36, 52, 11],
      [-38, 38, 11.5],
      [-30, 24, 13],
      [-15, 15, 14],
      [3, 12, 14.5],
      [20, 17, 14],
      [33, 28, 12.5],
      [39, 42, 11],
      [36, 55, 10],
      [-20, 33, 13],
      [-4, 30, 13.5],
      [13, 32, 13],
      [26, 40, 11.5],
      [-29, 43, 10]
    ];
    return /* @__PURE__ */ u(y, { children: [
      /* @__PURE__ */ n(ye, { c: e, face: Ht, blush: 0.9 }),
      /* @__PURE__ */ n("path", { d: "M-37 74C-38 96-34 112-20 120C-9 127 9 127 20 120C34 112 38 96 37 74C34 84 31 92 24 93C14 94 9 92 0 95C-9 92-14 94-24 93C-31 92-34 84-37 74Z", fill: e.url("hair") }),
      /* @__PURE__ */ n("path", { d: "M-26 108Q-20 117-10 119M24 109Q19 116 11 119", fill: "none", stroke: C(t, 0.3), strokeWidth: "1.8", strokeLinecap: "round", opacity: "0.5" }),
      /* @__PURE__ */ n(se, { shape: e.pose.face.mouth, y: 105, line: "#8a3b34" }),
      /* @__PURE__ */ n("path", { d: "M0 95C-5 91.6-15 93-19 100C-12 99.6-5 101 0 98.4C5 101 12 99.6 19 100C15 93 5 91.6 0 95Z", fill: t }),
      /* @__PURE__ */ n(xe, { c: e, e: { rx: 8, ry: 8.8, iris: "#4a2c18", line: Ee } }),
      /* @__PURE__ */ n(W, { c: e, x: -15.6, y: 63, side: -1, color: t, w: 10, h: 4.4 }),
      /* @__PURE__ */ n(W, { c: e, x: 15.6, y: 63, side: 1, color: t, w: 10, h: 4.4 }),
      s.map(([r, i, o], l) => /* @__PURE__ */ n("circle", { cx: r, cy: i, r: o, fill: l % 3 === 1 ? w(t, "#ffffff", 0.06) : t }, l)),
      s.map(([r, i, o], l) => /* @__PURE__ */ n("path", { d: `M${r - o * 0.55} ${i + o * 0.05}A${o * 0.56} ${o * 0.56} 0 0 1 ${r + o * 0.3} ${i - o * 0.48}`, fill: "none", stroke: C(t, 0.34), strokeWidth: "1.9", strokeLinecap: "round", opacity: "0.55" }, l))
    ] });
  },
  upperArm: (e) => /* @__PURE__ */ n("path", { d: U(34, 12.4, 11), fill: e.url("sleeve") }),
  foreArm: (e) => /* @__PURE__ */ u(y, { children: [
    /* @__PURE__ */ n("path", { d: "M-8.4 0L-6.6 33H6.6L8.4 0Z", fill: w(e.p.skin, "#ffffff", 0.03) }),
    /* @__PURE__ */ n("path", { d: "M-11 0A11 11 0 0 1 11 0L11.4 9Q0 12.6-11.4 9Z", fill: e.url("sleeve") }),
    /* @__PURE__ */ n("path", { d: "M-11.6 5.4Q0 9 11.6 5.4L11.8 11.4Q0 15-11.8 11.4Z", fill: "#e7ded2" })
  ] }),
  hand: (e, t) => Me(e, t, 1.08)
}, He = "#26212e", un = {
  m: { ...J, sx: 31 },
  bust: qe,
  backdrop: ["#effaf8", "#bfe3de"],
  cue: { dx: 8 },
  tempo: { move: 560, ease: "cubic-bezier(.35,.9,.4,1)", breathe: 4400 },
  poses: (e) => ({
    // Hands cupped together, head slightly inclined.
    idle: { R: { x: 4, y: e.sy + 36, h: 74, hand: "relax" }, L: { x: 4, y: e.sy + 40, h: 74, hand: "relax" }, head: { r: -4 }, face: { mouth: "soft" } },
    greeting: { R: { x: e.sx + 27, y: e.sy - 24, h: -170, hand: "open" }, face: { mouth: "smile" } },
    celebrating: { face: { mouth: "grin" } }
  }),
  defs: (e) => ge(e, e.p.hair ?? He, "#f7fafc", /* @__PURE__ */ n(S, { id: e.id("scrub"), stops: [C(e.p.primary, 0.12), b(e.p.primary, 0.14)] })),
  headBack: (e) => /* @__PURE__ */ n("path", { d: "M-40 60C-50 90-50 112-42 124Q-22 130-12 116H12Q22 130 42 124C50 112 50 90 40 60Z", fill: b(e.p.hair ?? He, 0.35) }),
  legs: (e) => /* @__PURE__ */ u(y, { children: [
    /* @__PURE__ */ n(Fe, { c: e, color: e.url("scrub"), shoes: /* @__PURE__ */ n(Ie, { color: "#fff", sole: e.p.accent }), w: 28 }),
    /* @__PURE__ */ n("path", { d: "M-31 196L-36 243Q-22 248-8 245L-4 196Z", fill: "#f4f8fb" }),
    /* @__PURE__ */ n("path", { d: "M31 196L36 243Q22 248 8 245L4 196Z", fill: "#e3ebf1" }),
    /* @__PURE__ */ n("path", { d: "M-8 245L-4 196M8 245L4 196", stroke: "#c3d0da", strokeWidth: "1.4" }),
    /* @__PURE__ */ n("path", { d: "M-29 208H-14V222Q-21.5 226-29 222ZM14 208H29V222Q21.5 226 14 222Z", fill: "#fff", stroke: "#c3d0da", strokeWidth: "1.3" }),
    /* @__PURE__ */ n("path", { d: "M20 211.5h3v3h3v3h-3v3h-3v-3h-3v-3h3z", fill: "#ef6b73" })
  ] }),
  torso: (e) => /* @__PURE__ */ u(y, { children: [
    /* @__PURE__ */ n("path", { d: "M-12 124C-22 128-38 129-40 145C-40 164-32 176-31 204H31C32 176 40 164 40 145C38 129 22 128 12 124Z", fill: e.url("scrub") }),
    /* @__PURE__ */ n("path", { d: "M-12 122L0 147L12 122Z", fill: w(e.p.skin, "#ffffff", 0.05) }),
    /* @__PURE__ */ n(ke, { c: e, w: 9.4 }),
    /* @__PURE__ */ n("path", { d: "M-13 123L0 149L13 123", fill: "none", stroke: C(e.p.primary, 0.42), strokeWidth: "2.4" }),
    /* @__PURE__ */ n("path", { d: "M-14 123C-24 128-38 129-40 145C-40 164-33 176-32 206H-5C-6 180-9 158-14 123Z", fill: "#f7fafc" }),
    /* @__PURE__ */ n("path", { d: "M14 123C24 128 38 129 40 145C40 164 33 176 32 206H5C6 180 9 158 14 123Z", fill: "#e9f0f5" }),
    /* @__PURE__ */ n("path", { d: "M-14 123L-24 131L-19 147L-8 166Z", fill: "#fff", stroke: "#c3d0da", strokeWidth: "1.2", strokeLinejoin: "round" }),
    /* @__PURE__ */ n("path", { d: "M14 123L24 131L19 147L8 166Z", fill: "#fff", stroke: "#c3d0da", strokeWidth: "1.2", strokeLinejoin: "round" }),
    /* @__PURE__ */ n("path", { d: "M-13 121C-22 140-18 158-8 168M13 121C22 138 20 152 17 160", fill: "none", stroke: "#2f3b4c", strokeWidth: "3", strokeLinecap: "round" }),
    /* @__PURE__ */ n("circle", { cx: "17", cy: "165", r: "6", fill: "#d6dee6", stroke: "#2f3b4c", strokeWidth: "2" }),
    /* @__PURE__ */ n("circle", { cx: "17", cy: "165", r: "2.2", fill: "#8fa0b0" })
  ] }),
  head: (e) => {
    const t = e.p.hair ?? He;
    return /* @__PURE__ */ u(y, { children: [
      /* @__PURE__ */ n("path", { d: "M-40 88C-48 42-34 17 0 17C34 17 48 42 40 88Z", fill: b(t, 0.2) }),
      /* @__PURE__ */ n(ye, { c: e, face: Dt, blush: 1.25, ears: !1 }),
      /* @__PURE__ */ n(se, { shape: e.pose.face.mouth, y: 102, line: "#a34550", s: 0.94 }),
      /* @__PURE__ */ n(xe, { c: e, e: { rx: 8.2, ry: 9, iris: "#4b3528", line: Ee, lashes: !0 } }),
      /* @__PURE__ */ n(W, { c: e, x: -15.4, y: 64, side: -1, color: w(t, e.p.skin, 0.15), w: 7.8, h: 2 }),
      /* @__PURE__ */ n(W, { c: e, x: 15.4, y: 64, side: 1, color: w(t, e.p.skin, 0.15), w: 7.8, h: 2 }),
      /* @__PURE__ */ n("path", { d: "M-33 50C-34 74-31 96-37 121C-49 119-50 96-46 74C-46 38-32 15 0 15C32 15 46 38 46 74C50 96 49 119 37 121C31 96 34 74 33 50C22 57 9 59 0 58.5C-9 59-22 57-33 50Z", fill: e.url("hair") }),
      /* @__PURE__ */ n("path", { d: "M-33 50C-22 57-9 59 0 58.5C9 59 22 57 33 50", fill: "none", stroke: b(t, 0.5), strokeWidth: "1.3", opacity: "0.7" }),
      /* @__PURE__ */ n("path", { d: "M-14 57L-12 42M4 58L4 42M19 55L16 41", stroke: b(t, 0.4), strokeWidth: "1.2", strokeLinecap: "round", opacity: "0.6" }),
      /* @__PURE__ */ n("path", { d: "M-37 42C-30 30-16 25 2 26C18 27 30 32 37 43", fill: "none", stroke: C(t, 0.42), strokeWidth: "4", strokeLinecap: "round", opacity: "0.38" }),
      /* @__PURE__ */ n("rect", { x: "28", y: "40", width: "15", height: "5", rx: "2.5", fill: e.p.accent, transform: "rotate(52 35 42)" })
    ] });
  },
  upperArm: () => /* @__PURE__ */ n("path", { d: U(J.l1, 10.4, 9), fill: "#f1f6f9", stroke: "#cfdae3", strokeWidth: "1" }),
  foreArm: () => /* @__PURE__ */ u(y, { children: [
    /* @__PURE__ */ n("path", { d: "M-9 0A9 9 0 0 1 9 0L8 31Q0 34-8 31Z", fill: "#f1f6f9" }),
    /* @__PURE__ */ n("path", { d: "M-9 0L-8 31Q0 34 8 31L9 0", fill: "none", stroke: "#cfdae3", strokeWidth: "1" }),
    /* @__PURE__ */ n("path", { d: "M-8.2 26Q0 29 8.2 26", fill: "none", stroke: "#cfdae3", strokeWidth: "1.3" })
  ] }),
  hand: (e, t) => Me(e, t, 0.92)
};
function le({ c: e, x: t, y: s, side: r, w: i, h: o, color: l }) {
  const a = e.pose.face, c = a.eyes === "wink" ? r === 1 ? "happy" : "open" : a.eyes, [h, d] = r === 1 ? a.browR : a.browL, p = d / 16 * o * 0.34 * r, f = -o / 2 + a.lid * o * 0.8 + Math.max(-2, Math.min(2, h * 0.4));
  return /* @__PURE__ */ n("g", { transform: `translate(${t} ${s})`, children: /* @__PURE__ */ n("g", { className: "nx-j nx-gaze", style: { transform: `translate(calc(${a.gaze[0] * 1.3}px + var(--nx-gx, 0) * 1px), calc(${a.gaze[1] * 1.1}px + var(--nx-gy, 0) * 1px))` }, children: c === "open" ? /* @__PURE__ */ n("g", { className: "nx-blink", children: /* @__PURE__ */ n("path", { className: "nx-morph", d: `M${-i / 2} ${f + 2 - p}Q0 ${f - 2.6} ${i / 2} ${f + 2 + p}V${o / 2 - i / 2}Q${i / 2} ${o / 2} 0 ${o / 2}Q${-i / 2} ${o / 2} ${-i / 2} ${o / 2 - i / 2}Z`, fill: l, stroke: l, strokeWidth: "2.4", strokeLinejoin: "round" }) }) : /* @__PURE__ */ n("path", { d: c === "happy" ? `M${-i * 0.8} 3Q0 ${-o * 0.62} ${i * 0.8} 3` : `M${-i * 0.8}-1Q0 ${o * 0.42} ${i * 0.8}-1`, fill: "none", stroke: l, strokeWidth: "4", strokeLinecap: "round" }) }) });
}
const pn = {
  smile: "M-9-1Q0 6.5 9-1",
  grin: "M-11-3Q0-1 11-3Q8 9 0 9Q-8 9-11-3Z",
  laugh: "M-12-4Q0-2 12-4Q9 13 0 13Q-9 13-12-4Z",
  flat: "M-7 1H7",
  soft: "M-7 0Q0 4.5 7 0",
  sad: "M-7 3Q0-3 7 3",
  skew: "M-8 3Q-3-2 1 1T8-1",
  oh: "M0-4A4 5 0 1 1-.1-4Z"
};
function et({ c: e, y: t, color: s, s: r = 1 }) {
  const i = e.pose.face.mouth;
  if (i === "talk")
    return /* @__PURE__ */ n("g", { transform: `translate(0 ${t + 1}) scale(${r})`, children: [-10, -5, 0, 5, 10].map((l, a) => /* @__PURE__ */ n("g", { transform: `translate(${l} 0)`, children: /* @__PURE__ */ n("rect", { className: `nx-level nx-l${a % 3}`, x: "-1.5", y: -7 + Math.abs(l) * 0.36, width: "3", height: 14 - Math.abs(l) * 0.72, rx: "1.5", fill: s }) }, l)) });
  const o = i === "grin" || i === "laugh";
  return /* @__PURE__ */ n("path", { transform: `translate(0 ${t}) scale(${r})`, d: pn[i], fill: o ? s : "none", stroke: s, strokeWidth: "2.8", strokeLinecap: "round", strokeLinejoin: "round" });
}
const mn = {
  m: { sx: 39, sy: 145, l1: 31, l2: 29, hw: 47, ear: 70, chin: 112, neck: 116 },
  bust: [-84, -6, 168],
  backdrop: ["#2c405a", "#101926"],
  // Servo motion: brisk, even, no overshoot.
  tempo: { move: 300, ease: "cubic-bezier(.65,0,.35,1)", breathe: 3200 },
  floats: !0,
  full: [-160, -24, 320],
  cue: { dx: 8 },
  poses: (e) => ({ idle: { R: { x: e.sx + 15, y: e.sy + 50, h: 6, hand: "relax" }, L: { x: e.sx + 15, y: e.sy + 50, h: 6, hand: "relax" } } }),
  defs: (e) => /* @__PURE__ */ u(y, { children: [
    /* @__PURE__ */ n(S, { id: e.id("shell"), a: [0.1, 0, 0.85, 1], stops: ["#ffffff", "#dfe8f1", "#93a7bd"] }),
    /* @__PURE__ */ n(S, { id: e.id("limb"), a: [0, 0, 1, 0], stops: ["#f7fafd", "#cbd8e5", "#94a7bb"] }),
    /* @__PURE__ */ n(S, { id: e.id("glass"), a: [0.2, 0, 0.7, 1], stops: ["#26384d", e.p.secondary, "#070a0e"] }),
    /* @__PURE__ */ n(S, { id: e.id("joint"), stops: [C(e.p.primary, 0.15), b(e.p.primary, 0.4)] }),
    /* @__PURE__ */ n(X, { id: e.id("core"), c: [0.5, 0.5, 0.5], stops: [[0, "#ffffff"], [0.4, e.p.accent], [1, e.p.accent, 0]] }),
    /* @__PURE__ */ u("linearGradient", { id: e.id("beam"), x1: "0", y1: "0", x2: "0", y2: "1", children: [
      /* @__PURE__ */ n("stop", { offset: "0", stopColor: e.p.accent, stopOpacity: ".75" }),
      /* @__PURE__ */ n("stop", { offset: "1", stopColor: e.p.accent, stopOpacity: "0" })
    ] })
  ] }),
  back: (e) => /* @__PURE__ */ n("path", { className: "nx-glow", d: "M-15 226L-30 280H30L15 226Z", fill: e.url("beam") }),
  torso: (e) => /* @__PURE__ */ u(y, { children: [
    /* @__PURE__ */ n("path", { d: "M-13 108H13V134H-13Z", fill: e.url("joint") }),
    /* @__PURE__ */ n("path", { d: "M-13 116H13M-13 122.5H13", stroke: "#0c1118", strokeWidth: "1.6", opacity: "0.6" }),
    /* @__PURE__ */ n("path", { d: "M-24 197Q0 190 24 197L16 226Q0 233-16 226Z", fill: e.url("joint") }),
    /* @__PURE__ */ n("ellipse", { cx: "0", cy: "227", rx: "15", ry: "4.6", fill: e.p.accent }),
    /* @__PURE__ */ n("path", { d: "M-26 129Q0 122 26 129C42 132 49 142 46 158C43 180 34 194 26 201Q0 210-26 201C-34 194-43 180-46 158C-49 142-42 132-26 129Z", fill: e.url("shell") }),
    /* @__PURE__ */ n("path", { d: "M-30 184Q0 194 30 184", fill: "none", stroke: "#7f93a8", strokeWidth: "1.6" }),
    /* @__PURE__ */ n("path", { d: "M-20 131Q0 146 20 131", fill: "none", stroke: "#7f93a8", strokeWidth: "1.6" }),
    /* @__PURE__ */ n("circle", { cx: "0", cy: "163", r: "13", fill: e.url("glass"), stroke: "#8497ab", strokeWidth: "1.6" }),
    /* @__PURE__ */ n("circle", { className: "nx-glow", cx: "0", cy: "163", r: "10.5", fill: e.url("core") }),
    /* @__PURE__ */ n("path", { d: "M-36 146Q-35 164-28 176", fill: "none", stroke: "#fff", strokeWidth: "3.4", strokeLinecap: "round", opacity: "0.8" })
  ] }),
  head: (e) => /* @__PURE__ */ u(y, { children: [
    /* @__PURE__ */ n("path", { d: "M34 34L50-2Q53-6 54-1L50 44Z", fill: e.url("limb") }),
    /* @__PURE__ */ n("circle", { className: "nx-glow", cx: "52.5", cy: "-3", r: "4.6", fill: e.p.accent }),
    /* @__PURE__ */ n("path", { d: "M-34 34L-41 16Q-42 12-39 13L-24 28Z", fill: "#a9bacb" }),
    [-1, 1].map((t) => /* @__PURE__ */ u("g", { transform: `translate(${t * 47} 71)`, children: [
      /* @__PURE__ */ n("rect", { x: "-7", y: "-16", width: "14", height: "32", rx: "6.5", fill: e.url("joint") }),
      /* @__PURE__ */ n("rect", { className: "nx-glow", x: "-1.7", y: "-9", width: "3.4", height: "18", rx: "1.7", fill: e.p.accent })
    ] }, t)),
    /* @__PURE__ */ n("path", { d: "M0 21C32 21 46 32 47 62C48 98 34 114 0 114C-34 114-48 98-47 62C-46 32-32 21 0 21Z", fill: e.url("shell") }),
    /* @__PURE__ */ n("path", { d: "M0 40C27 40 37 45 38 66C39 93 29 103 0 103C-29 103-39 93-38 66C-37 45-27 40 0 40Z", fill: e.url("glass"), stroke: "#7f93a8", strokeWidth: "1.6" }),
    /* @__PURE__ */ n("path", { d: "M-32 58C-31 48-22 45-8 44.5L-20 70Q-30 74-32 58Z", fill: "#fff", opacity: "0.1" }),
    /* @__PURE__ */ n("path", { d: "M-30 32Q-14 25 6 25", fill: "none", stroke: "#fff", strokeWidth: "3.6", strokeLinecap: "round" }),
    /* @__PURE__ */ n("path", { d: "M0 21V39", stroke: "#9db0c3", strokeWidth: "1.6" }),
    /* @__PURE__ */ u("g", { className: "nx-lit", children: [
      /* @__PURE__ */ n(le, { c: e, x: -16, y: 69, side: -1, w: 11, h: 19, color: e.p.accent }),
      /* @__PURE__ */ n(le, { c: e, x: 16, y: 69, side: 1, w: 11, h: 19, color: e.p.accent }),
      /* @__PURE__ */ n(et, { c: e, y: 89, color: e.p.accent, s: 0.9 })
    ] })
  ] }),
  upperArm: (e) => /* @__PURE__ */ u(y, { children: [
    /* @__PURE__ */ n("circle", { r: "11", fill: e.url("joint") }),
    /* @__PURE__ */ n("path", { d: "M-8 4Q0-1 8 4L7 26Q0 30-7 26Z", fill: e.url("limb") })
  ] }),
  foreArm: (e) => /* @__PURE__ */ u(y, { children: [
    /* @__PURE__ */ n("circle", { r: "6.8", fill: e.url("joint") }),
    /* @__PURE__ */ n("path", { d: "M-7 5Q0 1 7 5L9.6 26Q0 31-9.6 26Z", fill: e.url("limb") }),
    /* @__PURE__ */ n("path", { d: "M-8.6 21.5Q0 25.5 8.6 21.5", fill: "none", stroke: e.p.accent, strokeWidth: "2.2" })
  ] }),
  hand: (e, t) => /* @__PURE__ */ n(ce, { shape: t, fill: w(e.p.primary, "#ffffff", 0.28), line: b(e.p.primary, 0.4), fingers: 3, s: 0.95 })
}, gt = "M84 0A84 22 0 0 1-84 0", gn = "M-84 0A84 22 0 0 1 84 0", yn = {
  m: { sx: 44, sy: 166, l1: 28, l2: 28, hw: 54, ear: 112, chin: 172, neck: 122 },
  bust: [-94, 28, 188],
  full: [-124, 6, 248],
  backdrop: ["#3a2f70", "#130e2b"],
  tempo: { move: 700, ease: "cubic-bezier(.3,.7,.3,1)", breathe: 4800 },
  floats: !0,
  cue: { dx: 6, dy: -8 },
  poses: (e) => ({ idle: { R: { x: e.sx + 26, y: e.sy + 32, h: -24, hand: "relax" }, L: { x: e.sx + 26, y: e.sy + 32, h: -24, hand: "relax" } } }),
  defs: (e) => /* @__PURE__ */ u(y, { children: [
    /* @__PURE__ */ n(X, { id: e.id("orb"), c: [0.34, 0.26, 0.86], stops: [[0, C(e.p.accent, 0.62)], [0.3, e.p.accent], [0.68, e.p.primary], [1, "#2a1770"]] }),
    /* @__PURE__ */ n(X, { id: e.id("aura"), c: [0.5, 0.5, 0.5], stops: [[0.45, e.p.glow, 0.55], [1, e.p.glow, 0]] }),
    /* @__PURE__ */ n(X, { id: e.id("rim"), c: [0.5, 0.42, 0.58], stops: [[0.76, "#7ff0ff", 0], [1, "#7ff0ff", 0.75]] }),
    /* @__PURE__ */ n(S, { id: e.id("ring"), a: [0, 0, 1, 0], stops: ["#ffd7f4", C(e.p.accent, 0.3), "#7ff0ff"] }),
    /* @__PURE__ */ n(X, { id: e.id("mitt"), stops: [[0, "#ffffff"], [0.5, C(e.p.accent, 0.45)], [1, e.p.primary]] })
  ] }),
  headBack: (e) => /* @__PURE__ */ u(y, { children: [
    /* @__PURE__ */ n("circle", { className: "nx-glow", cx: "0", cy: "122", r: "80", fill: e.url("aura") }),
    /* @__PURE__ */ u("g", { transform: "translate(0 130) rotate(-15)", children: [
      /* @__PURE__ */ n("path", { d: gn, fill: "none", stroke: e.url("ring"), strokeWidth: "5", opacity: "0.45" }),
      /* @__PURE__ */ n("g", { className: "nx-moon nx-moon--back", children: /* @__PURE__ */ n("circle", { r: "6.5", fill: "#b9f6ff" }) })
    ] })
  ] }),
  head: (e) => /* @__PURE__ */ u(y, { children: [
    /* @__PURE__ */ n("circle", { cx: "0", cy: "122", r: "54", fill: e.url("orb") }),
    /* @__PURE__ */ n("path", { d: "M-46 142C-24 168 22 170 48 138C40 172-24 186-46 142Z", fill: "#7ff0ff", opacity: "0.18" }),
    /* @__PURE__ */ n("path", { d: "M-50 112C-30 96-8 120 14 104C30 93 42 98 52 108", fill: "none", stroke: "#fff", strokeWidth: "7", opacity: "0.09" }),
    /* @__PURE__ */ n("circle", { cx: "0", cy: "122", r: "54", fill: e.url("rim") }),
    /* @__PURE__ */ n("path", { d: "M-38 100C-34 86-22 77-9 75", fill: "none", stroke: "#fff", strokeWidth: "6.5", strokeLinecap: "round", opacity: "0.8" }),
    /* @__PURE__ */ n("circle", { cx: "3", cy: "75", r: "3", fill: "#fff", opacity: "0.8" }),
    /* @__PURE__ */ u("g", { className: "nx-lit", children: [
      /* @__PURE__ */ n(le, { c: e, x: -17, y: 109, side: -1, w: 12, h: 24, color: "#ffffff" }),
      /* @__PURE__ */ n(le, { c: e, x: 17, y: 109, side: 1, w: 12, h: 24, color: "#ffffff" }),
      /* @__PURE__ */ n(et, { c: e, y: 130, color: "#ffffff" })
    ] }),
    /* @__PURE__ */ u("g", { transform: "translate(0 130) rotate(-15)", children: [
      /* @__PURE__ */ n("path", { d: gt, fill: "none", stroke: e.url("ring"), strokeWidth: "5", strokeLinecap: "round" }),
      /* @__PURE__ */ n("path", { d: gt, fill: "none", stroke: "#fff", strokeWidth: "1.4", opacity: "0.7", transform: "translate(0 -1)" }),
      /* @__PURE__ */ u("g", { className: "nx-moon nx-moon--front", children: [
        /* @__PURE__ */ n("circle", { r: "7.5", fill: "#dffbff" }),
        /* @__PURE__ */ n("circle", { r: "7.5", fill: "#7ff0ff", opacity: "0.5" }),
        /* @__PURE__ */ n("circle", { cx: "-2.4", cy: "-2.4", r: "2.2", fill: "#fff" })
      ] })
    ] })
  ] }),
  // The hands are part of the same field as the ring, so nothing connects them.
  hand: (e, t) => /* @__PURE__ */ n(ce, { shape: t, fill: C(e.p.accent, 0.42), line: e.p.primary, fingers: 3, s: 1.15 })
}, Ce = "M0 0V-10H8V-20H16V-30H26V-20H32V0Z", kn = {
  m: { sx: 31, sy: 168, l1: 27, l2: 25, hw: 52, ear: 104, chin: 148, neck: 150 },
  bust: [-92, 12, 176],
  backdrop: ["#efeaff", "#c4b7ff"],
  tempo: { move: 280, ease: "cubic-bezier(.3,1.5,.5,1)", breathe: 2200 },
  cue: { dx: 2, dy: -14 },
  poses: (e) => ({
    idle: { R: { x: e.sx + 20, y: e.sy + 34, h: -20, hand: "relax" }, L: { x: e.sx + 20, y: e.sy + 34, h: -20, hand: "relax" }, head: { r: 3 }, face: { mouth: "grin", lid: 0.03 } },
    greeting: { face: { mouth: "laugh" }, head: { r: 9 } },
    thinking: { head: { r: -10 } }
  }),
  defs: (e) => /* @__PURE__ */ u(y, { children: [
    /* @__PURE__ */ n(S, { id: e.id("body"), a: [0.1, 0, 0.8, 1], stops: [C(e.p.primary, 0.32), e.p.primary, w(e.p.primary, "#e8872a", 0.55)] }),
    /* @__PURE__ */ n(S, { id: e.id("side"), stops: [w(e.p.primary, "#e8872a", 0.6), w(e.p.primary, "#b9551b", 0.75)] }),
    /* @__PURE__ */ n(X, { id: e.id("face"), c: [0.45, 0.3, 0.8], stops: [[0, "#fffbe8"], [1, "#ffe9a8"]] })
  ] }),
  back: (e) => (
    // Tail: a cable ending in a plug.
    /* @__PURE__ */ n("g", { transform: "translate(18 226)", children: /* @__PURE__ */ u("g", { className: "nx-sway", children: [
      /* @__PURE__ */ n("path", { d: "M0 0C34 16 62 0 56-26C52-42 66-52 74-44", fill: "none", stroke: e.p.secondary, strokeWidth: "6.5", strokeLinecap: "round" }),
      /* @__PURE__ */ u("g", { transform: "translate(77 -46) rotate(52)", children: [
        /* @__PURE__ */ n("path", { d: "M-4.5-10V-19M4.5-10V-19", stroke: "#c9ccda", strokeWidth: "3.6", strokeLinecap: "round" }),
        /* @__PURE__ */ n("rect", { x: "-10", y: "-12", width: "20", height: "17", rx: "5", fill: e.p.accent })
      ] })
    ] }) })
  ),
  legs: (e) => /* @__PURE__ */ n(y, { children: [-1, 1].map((t) => /* @__PURE__ */ u("g", { transform: `translate(${t * 17} 0)`, children: [
    /* @__PURE__ */ n("rect", { x: "-10", y: "224", width: "20", height: "50", rx: "8", fill: e.url("side") }),
    /* @__PURE__ */ n("path", { d: "M-14 287V276Q-14 268-5 268H6Q15 268 15 276V287Q0 290-14 287Z", fill: e.p.accent }),
    /* @__PURE__ */ n("path", { d: "M-14 282.5H15V287Q0 290-14 287Z", fill: "#fff" })
  ] }, t)) }),
  torso: (e) => /* @__PURE__ */ u(y, { children: [
    /* @__PURE__ */ n("rect", { x: "-27", y: "148", width: "66", height: "94", rx: "20", fill: e.url("side") }),
    /* @__PURE__ */ n("rect", { x: "-35", y: "148", width: "68", height: "94", rx: "20", fill: e.url("body") }),
    /* @__PURE__ */ n("rect", { x: "-23", y: "172", width: "44", height: "54", rx: "12", fill: e.p.secondary }),
    /* @__PURE__ */ n("path", { d: "M-14 191H-8V185H-2V191H4V197H-2V203H-8V197H-14Z", fill: "#fff" }),
    /* @__PURE__ */ n("circle", { cx: "13", cy: "188", r: "3.6", fill: e.p.accent }),
    /* @__PURE__ */ n("circle", { cx: "13", cy: "199", r: "3.6", fill: "#5fe0c0" }),
    /* @__PURE__ */ n("path", { d: "M-14 213H-6M-2 213H6", stroke: "#7d7d94", strokeWidth: "3.4", strokeLinecap: "round" })
  ] }),
  head: (e) => /* @__PURE__ */ u(y, { children: [
    /* @__PURE__ */ u("g", { transform: "translate(-50 62)", children: [
      /* @__PURE__ */ n("path", { d: Ce, fill: e.url("side"), transform: "translate(6 0)" }),
      /* @__PURE__ */ n("path", { d: Ce, fill: e.url("body") }),
      /* @__PURE__ */ n("path", { d: "M10-1V-10H16V-18H22V-1Z", fill: e.p.accent })
    ] }),
    /* @__PURE__ */ u("g", { transform: "translate(46 62) scale(-1 1)", children: [
      /* @__PURE__ */ n("path", { d: Ce, fill: e.url("side"), transform: "translate(-7 0)" }),
      /* @__PURE__ */ n("path", { d: Ce, fill: e.url("body") }),
      /* @__PURE__ */ n("path", { d: "M10-1V-10H16V-18H22V-1Z", fill: e.p.accent })
    ] }),
    /* @__PURE__ */ n("rect", { x: "-42", y: "56", width: "98", height: "94", rx: "24", fill: e.url("side") }),
    /* @__PURE__ */ n("rect", { x: "-52", y: "56", width: "100", height: "94", rx: "24", fill: e.url("body") }),
    /* @__PURE__ */ n("rect", { x: "-43", y: "72", width: "82", height: "69", rx: "18", fill: e.url("face") }),
    /* @__PURE__ */ n("path", { d: "M-38 66Q-30 61-14 61", fill: "none", stroke: "#fff", strokeWidth: "4", strokeLinecap: "round", opacity: "0.75" }),
    /* @__PURE__ */ u("g", { fill: e.p.accent, opacity: "0.85", children: [
      /* @__PURE__ */ n("path", { d: "M-39 117H-33V111H-27V117H-33V123H-39Z" }),
      /* @__PURE__ */ n("path", { d: "M23 117H29V111H35V117H29V123H23Z" })
    ] }),
    /* @__PURE__ */ n(se, { shape: e.pose.face.mouth, x: -2, y: 123, line: "#7a3b2a", s: 0.95, teeth: !1 }),
    /* @__PURE__ */ n(ae, { c: e, x: -21, y: 101, side: -1, e: { rx: 12, ry: 13.5, iris: "#4a3aa8", lid: "#ffd568", line: e.p.secondary, ir: 9.5 } }),
    /* @__PURE__ */ n(ae, { c: e, x: 17, y: 101, side: 1, e: { rx: 12, ry: 13.5, iris: "#4a3aa8", lid: "#ffd568", line: e.p.secondary, ir: 9.5 } }),
    /* @__PURE__ */ n(W, { c: e, x: -21, y: 80, side: -1, color: w(e.p.primary, "#a2471b", 0.8), w: 7, h: 3 }),
    /* @__PURE__ */ n(W, { c: e, x: 17, y: 80, side: 1, color: w(e.p.primary, "#a2471b", 0.8), w: 7, h: 3 })
  ] }),
  upperArm: (e) => /* @__PURE__ */ n("path", { d: U(27, 9, 8), fill: e.url("side") }),
  foreArm: (e) => /* @__PURE__ */ n("path", { d: U(25, 8, 7.6), fill: e.url("body") }),
  hand: (e, t) => /* @__PURE__ */ n(ce, { shape: t, fill: e.p.accent, line: b(e.p.accent, 0.35), fingers: 3, s: 1.05 })
}, xn = {
  m: { sx: 30, sy: 142, l1: 37, l2: 34, hw: 32, ear: 74, chin: 114, neck: 118 },
  bust: [-80, -2, 160],
  backdrop: ["#c9d8e6", "#7f9bb5"],
  tempo: { move: 760, ease: "cubic-bezier(.45,0,.15,1)", breathe: 5200 },
  cue: { dx: 26, dy: 2 },
  poses: (e) => ({
    // Fingertips together, still.
    idle: { R: { x: 9, y: e.sy + 38, h: 96, hand: "relax" }, L: { x: 9, y: e.sy + 38, h: 96, hand: "relax" } },
    greeting: { R: { x: e.sx + 20, y: e.sy - 22, h: -176, hand: "open" }, head: { r: 2 }, face: { mouth: "smile" } },
    // A single raised hand rather than a leap.
    celebrating: { L: { x: 6, y: e.sy + 20, h: 100, hand: "relax" }, face: { mouth: "smile" } },
    happy: { face: { mouth: "smile" } },
    gesture: { face: { mouth: "smile" } },
    recommending: { face: { mouth: "smile" } },
    success: { face: { mouth: "smile" } }
  }),
  defs: (e) => /* @__PURE__ */ u(y, { children: [
    /* @__PURE__ */ n(S, { id: e.id("shell"), a: [0.1, 0, 0.9, 1], stops: ["#ffffff", e.p.primary, "#aebbc8"] }),
    /* @__PURE__ */ n(S, { id: e.id("suit"), a: [0, 0, 1, 1], stops: ["#3c4654", e.p.secondary] }),
    /* @__PURE__ */ n(S, { id: e.id("limb"), a: [0, 0, 1, 0], stops: ["#ffffff", "#dbe2e9", "#a5b3c1"] })
  ] }),
  headBack: (e) => (
    // Concentric arcs: the character's name, and its reaction to sound.
    /* @__PURE__ */ n("g", { fill: "none", stroke: "#fff", strokeLinecap: "round", children: [46, 57, 68].map((t, s) => /* @__PURE__ */ n(
      "path",
      {
        className: `nx-echo nx-e${s}`,
        strokeWidth: 4 - s * 0.8,
        stroke: s === 0 ? "#ffffff" : C(e.p.accent, 0.35),
        d: `M${-t * 0.8} ${70 - t * 0.6}A${t} ${t} 0 0 0 ${-t * 0.8} ${70 + t * 0.6}M${t * 0.8} ${70 - t * 0.6}A${t} ${t} 0 0 1 ${t * 0.8} ${70 + t * 0.6}`
      },
      t
    )) })
  ),
  legs: (e) => /* @__PURE__ */ n(y, { children: [-1, 1].map((t) => /* @__PURE__ */ u("g", { transform: `scale(${t} 1)`, children: [
    /* @__PURE__ */ n("path", { d: "M1 194H22C24 222 20 250 17 280H7C6 250 3 226 1 206Z", fill: e.url("suit") }),
    /* @__PURE__ */ n("path", { d: "M6.5 236Q12 231 18.5 236L16.5 270Q12 274 8.5 270Z", fill: t === 1 ? "#c5cfd9" : "#f3f6f9" }),
    /* @__PURE__ */ n("path", { d: "M6 277H17Q22 281 23 287H5Z", fill: t === 1 ? "#c5cfd9" : "#f3f6f9" })
  ] }, t)) }),
  torso: (e) => /* @__PURE__ */ u(y, { children: [
    /* @__PURE__ */ n("path", { d: "M-7.5 104H7.5V136H-7.5Z", fill: e.url("suit") }),
    /* @__PURE__ */ n("path", { d: "M-7.5 115H7.5M-7.5 121H7.5M-7.5 127H7.5", stroke: "#7f90a3", strokeWidth: "1.2", opacity: "0.6" }),
    /* @__PURE__ */ n("path", { d: "M-10 128C-20 131-34 131-37 143C-36 162-20 172-19 188L-23 204Q0 212 23 204L19 188C20 172 36 162 37 143C34 131 20 131 10 128Z", fill: e.url("suit") }),
    /* @__PURE__ */ n("path", { d: "M-10 128C-20 131-34 131-37 143C-36 158-24 167-18 174Q-8 170-2.6 178V137Q-8 134-10 128Z", fill: e.url("shell") }),
    /* @__PURE__ */ n("path", { d: "M10 128C20 131 34 131 37 143C36 158 24 167 18 174Q8 170 2.6 178V137Q8 134 10 128Z", fill: e.url("shell") }),
    /* @__PURE__ */ n("path", { className: "nx-glow", d: "M0 142V186", stroke: e.p.glow, strokeWidth: "2.8", strokeLinecap: "round" }),
    /* @__PURE__ */ n("path", { d: "M-21 196Q0 190 21 196L23 205Q0 213-23 205Z", fill: e.url("shell") })
  ] }),
  head: (e) => /* @__PURE__ */ u(y, { children: [
    /* @__PURE__ */ n("path", { d: "M0 15C27 15 39 34 38 62C37 84 31 98 20 106H-20C-31 98-37 84-38 62C-39 34-27 15 0 15Z", fill: e.url("suit") }),
    /* @__PURE__ */ n("path", { d: "M-26 34C-20 25-10 21 0 21", fill: "none", stroke: "#8496aa", strokeWidth: "2.6", strokeLinecap: "round", opacity: "0.8" }),
    /* @__PURE__ */ n("path", { d: "M0 31C22 31 31 44 31 66C31 90 18 115 0 115C-18 115-31 90-31 66C-31 44-22 31 0 31Z", fill: e.url("shell") }),
    /* @__PURE__ */ n("path", { d: "M0 31V50", stroke: "#a9b7c5", strokeWidth: "1.5" }),
    /* @__PURE__ */ n("circle", { className: "nx-glow", cx: "0", cy: "53", r: "2.6", fill: e.p.accent }),
    /* @__PURE__ */ n("path", { d: "M-28 66Q-29 62-25 61.5Q0 57 25 61.5Q29 62 28 66C28 77 23 82.5 14 83Q0 84-14 83C-23 82.5-28 77-28 66Z", fill: e.p.secondary }),
    /* @__PURE__ */ n("path", { d: "M-24 65Q-12 61.5 0 61.5", fill: "none", stroke: "#fff", strokeWidth: "1.5", strokeLinecap: "round", opacity: "0.35" }),
    /* @__PURE__ */ u("g", { className: "nx-lit", children: [
      /* @__PURE__ */ n(le, { c: e, x: -14.5, y: 72, side: -1, w: 8, h: 12, color: "#a9e2ff" }),
      /* @__PURE__ */ n(le, { c: e, x: 14.5, y: 72, side: 1, w: 8, h: 12, color: "#a9e2ff" })
    ] }),
    /* @__PURE__ */ n(et, { c: e, y: 97, color: "#3f5266", s: 0.8 })
  ] }),
  upperArm: (e) => /* @__PURE__ */ u(y, { children: [
    /* @__PURE__ */ n("path", { d: U(37, 7.4, 5.6), fill: e.url("suit") }),
    /* @__PURE__ */ n("path", { d: "M-9.5-2A9.5 9.5 0 0 1 9.5-2L7.6 22Q0 27-7.6 22Z", fill: e.url("limb") })
  ] }),
  foreArm: (e) => /* @__PURE__ */ u(y, { children: [
    /* @__PURE__ */ n("circle", { r: "5.6", fill: e.url("suit") }),
    /* @__PURE__ */ n("path", { d: "M-5.8 5Q0 1 5.8 5L5.6 31Q0 34-5.6 31Z", fill: e.url("limb") })
  ] }),
  hand: (e, t) => /* @__PURE__ */ n(ce, { shape: t, fill: "#3a4553", line: "#8fa1b4", s: 0.82 })
}, Mn = "M0 0C-8-22 0-58 26-74C34-46 34-20 24 4Z", Cn = {
  m: { sx: 29, sy: 180, l1: 25, l2: 23, hw: 52, ear: 112, chin: 152, neck: 156 },
  bust: [-92, 14, 176],
  backdrop: ["#fff9e6", "#ffdf9f"],
  tempo: { move: 480, ease: "cubic-bezier(.3,1.5,.5,1)", breathe: 3e3 },
  cue: { dx: 16, dy: -8 },
  poses: (e) => ({
    idle: { R: { x: 9, y: e.sy + 26, h: 100, hand: "relax" }, L: { x: 9, y: e.sy + 26, h: 100, hand: "relax" }, head: { r: 3 }, face: { lid: 0.04 } },
    happy: { face: { mouth: "laugh" } }
  }),
  defs: (e) => /* @__PURE__ */ u(y, { children: [
    /* @__PURE__ */ n(S, { id: e.id("fur"), a: [0.1, 0, 0.8, 1], stops: [C(e.p.primary, 0.34), e.p.primary, w(e.p.primary, "#1f8f83", 0.5)] }),
    /* @__PURE__ */ n(S, { id: e.id("ear"), stops: ["#fff3c4", e.p.accent] }),
    /* @__PURE__ */ n(X, { id: e.id("lamp"), c: [0.5, 0.5, 0.5], stops: [[0, "#ffffff"], [0.32, "#ffe89a"], [0.5, e.p.accent, 0.55], [1, e.p.accent, 0]] }),
    /* @__PURE__ */ n(S, { id: e.id("wing"), a: [0, 0, 1, 1], stops: ["#ffffff", "#b8f3ff", "#c9b6ff"] })
  ] }),
  back: (e) => /* @__PURE__ */ u(y, { children: [
    [-1, 1].map((t) => /* @__PURE__ */ n("g", { transform: `translate(${t * 20} 188) scale(${t} 1)`, children: /* @__PURE__ */ u("g", { className: "nx-flutter", children: [
      /* @__PURE__ */ n("path", { d: "M0 0C14-34 50-40 62-26C68-8 40 10 0 6Z", fill: e.url("wing"), opacity: "0.85", stroke: "#fff", strokeWidth: "1.5" }),
      /* @__PURE__ */ n("path", { d: "M0 6C24 6 46 14 44 30C34 42 10 30 0 12Z", fill: e.url("wing"), opacity: "0.75", stroke: "#fff", strokeWidth: "1.5" })
    ] }) }, t)),
    /* @__PURE__ */ n("g", { transform: "translate(20 262)", children: /* @__PURE__ */ u("g", { className: "nx-sway", children: [
      /* @__PURE__ */ n("path", { d: "M-4 6C30 20 66 8 66-22C66-40 52-46 48-34C44-16 24-14-4-16Z", fill: e.url("fur") }),
      /* @__PURE__ */ n("path", { d: "M66-22C66-40 52-46 48-34Q50-26 55-27Q58-19 66-22Z", fill: e.p.accent })
    ] }) })
  ] }),
  legs: (e) => /* @__PURE__ */ n(y, { children: [-1, 1].map((t) => /* @__PURE__ */ u("g", { transform: `translate(${t * 20} 278) scale(${t} 1)`, children: [
    /* @__PURE__ */ n("path", { d: "M-15 9C-18-8 14-14 19 3Q20 10 14 10H-11Z", fill: e.url("fur") }),
    /* @__PURE__ */ n("path", { d: "M7 3.5V9M13 3V8.5", stroke: w(e.p.primary, "#14564f", 0.6), strokeWidth: "1.5", strokeLinecap: "round" })
  ] }, t)) }),
  torso: (e) => /* @__PURE__ */ u(y, { children: [
    /* @__PURE__ */ n("path", { d: "M-24 152C-42 176-48 212-42 246C-38 274-20 280 0 280C20 280 38 274 42 246C48 212 42 176 24 152Z", fill: e.url("fur") }),
    /* @__PURE__ */ n("path", { d: "M-23 214C-26 252-14 270 0 270C14 270 26 252 23 214Q0 200-23 214Z", fill: e.p.secondary }),
    /* @__PURE__ */ n("path", { d: "M-29 160L-31 178L-22 175L-19 191L-9 183L0 199L9 183L19 191L22 175L31 178L29 160Q0 146-29 160Z", fill: "#fffdf3", stroke: "#fffdf3", strokeWidth: "3", strokeLinejoin: "round" })
  ] }),
  head: (e) => {
    const t = w(e.p.primary, "#14564f", 0.6);
    return /* @__PURE__ */ u(y, { children: [
      [-1, 1].map((s) => /* @__PURE__ */ n("g", { transform: `translate(${s * 12} 66) scale(${s} 1)`, children: /* @__PURE__ */ u("g", { className: "nx-feeler", children: [
        /* @__PURE__ */ n("path", { d: "M0 0C0-22 6-36 18-38", fill: "none", stroke: t, strokeWidth: "3.4", strokeLinecap: "round" }),
        /* @__PURE__ */ n("circle", { className: "nx-glow", cx: "21", cy: "-39", r: "14", fill: e.url("lamp") }),
        /* @__PURE__ */ n("circle", { cx: "21", cy: "-39", r: "5.6", fill: "#ffe48a" }),
        /* @__PURE__ */ n("circle", { cx: "19.4", cy: "-41", r: "1.9", fill: "#fff" })
      ] }) }, s)),
      [-1, 1].map((s) => /* @__PURE__ */ n("g", { transform: `translate(${s * 28} 88) scale(${s} 1) rotate(26)`, children: /* @__PURE__ */ u("g", { className: "nx-ear", children: [
        /* @__PURE__ */ n("path", { d: Mn, fill: e.url("fur") }),
        /* @__PURE__ */ n("path", { d: "M6-4C2-22 8-46 23-58C27-38 26-20 19-3Z", fill: e.url("ear") })
      ] }) }, s)),
      /* @__PURE__ */ n("path", { d: "M-12 66L-6 56L0 64L7 54L12 66C38 68 50 86 51 106L60 114L51 120L55 132L43 134C32 150 16 154 0 154C-16 154-32 150-43 134L-55 132L-51 120L-60 114L-51 106C-50 86-38 68-12 66Z", fill: e.url("fur"), stroke: e.url("fur"), strokeWidth: "3", strokeLinejoin: "round" }),
      /* @__PURE__ */ n("path", { d: "M0 96C10 82 38 84 40 106C42 134 22 150 0 150C-22 150-42 134-40 106C-38 84-10 82 0 96Z", fill: e.p.secondary }),
      [-1, 1].map((s) => /* @__PURE__ */ n("ellipse", { cx: s * 31, cy: "129", rx: "7.5", ry: "5", fill: "#ff9fb0", opacity: "0.7" }, s)),
      /* @__PURE__ */ n(ae, { c: e, x: -20, y: 111, side: -1, e: { rx: 11.5, ry: 13.5, iris: "#1f7f8c", lid: "#dff3d6", line: "#24353a", ir: 10 } }),
      /* @__PURE__ */ n(ae, { c: e, x: 20, y: 111, side: 1, e: { rx: 11.5, ry: 13.5, iris: "#1f7f8c", lid: "#dff3d6", line: "#24353a", ir: 10 } }),
      /* @__PURE__ */ n(W, { c: e, x: -20, y: 90, side: -1, color: t, w: 6.5, h: 2.6 }),
      /* @__PURE__ */ n(W, { c: e, x: 20, y: 90, side: 1, color: t, w: 6.5, h: 2.6 }),
      /* @__PURE__ */ n("path", { d: "M-4.5 124.5Q0 121.5 4.5 124.5Q3.5 129.5 0 130.5Q-3.5 129.5-4.5 124.5Z", fill: "#f0788c" }),
      /* @__PURE__ */ n(se, { shape: e.pose.face.mouth, y: 136, line: "#5a3a3a", s: 0.8, teeth: !1 })
    ] });
  },
  upperArm: (e) => /* @__PURE__ */ n("path", { d: U(25, 9.6, 8.6), fill: e.url("fur") }),
  foreArm: (e) => /* @__PURE__ */ n("path", { d: U(23, 8.6, 7.8), fill: e.url("fur") }),
  hand: (e, t) => /* @__PURE__ */ n(ce, { shape: t, fill: C(e.p.primary, 0.3), line: w(e.p.primary, "#14564f", 0.6), fingers: 3, s: 0.98 })
}, $e = { alex: cn, emma: hn, sophia: dn, leo: fn, mia: un, nova: mn, orbit: yn, pixel: kn, echo: xn, lumi: Cn }, bn = (e = {}) => ({
  mouth: "smile",
  eyes: "open",
  lid: 0.14,
  gaze: [0, 0],
  browL: [0, 0],
  browR: [0, 0],
  ...e
}), wn = (e, t) => ({
  root: { y: 0, r: 0, ...e.root },
  head: { x: 0, y: 0, r: 0, ...e.head },
  shrug: e.shrug ?? 0,
  R: { ...t, ...e.R },
  L: { ...t, ...e.L },
  face: bn(e.face),
  fx: e.fx,
  prop: e.prop
});
function Ln(e) {
  const t = e.sy + 26;
  return {
    entering: { face: { mouth: "smile" } },
    idle: {},
    exiting: { R: { x: e.sx + 24, y: e.sy - 26, h: -168, hand: "open" }, face: { mouth: "smile", eyes: "happy" } },
    greeting: {
      head: { r: 5 },
      R: { x: e.sx + 31, y: e.sy - 34, h: -166, hand: "open" },
      face: { mouth: "grin", browL: [-3, 0], browR: [-3, 0], lid: 0 }
    },
    listening: {
      head: { x: 3, r: 9 },
      R: { x: e.hw + 9, y: e.ear + 15, h: 172, hand: "relax" },
      face: { mouth: "soft", browL: [-3, 3], browR: [-4, 3], gaze: [-1, 0], lid: 0 },
      fx: "soundwave"
    },
    thinking: {
      head: { r: -6 },
      R: { x: 13, y: e.chin + 14, h: 160, hand: "point" },
      L: { x: -14, y: e.sy + 38, h: 80, hand: "relax" },
      face: { mouth: "flat", gaze: [2.4, -3.4], browL: [-1, -4], browR: [-5, 6], lid: 0.05 },
      fx: "dots"
    },
    loading: {
      R: { x: e.sx + 18, y: e.sy + 22, h: -100, hand: "open" },
      face: { mouth: "smile", gaze: [3, 1.6], browL: [-1, 0], browR: [-1, 0] },
      fx: "spinner"
    },
    searching: {
      head: { x: 2, r: 4 },
      R: { x: 21, y: e.ear + 32, h: 186, hand: "relax" },
      face: { mouth: "oh", gaze: [1, 0], browL: [2, -5], browR: [-5, 4], lid: 0.05 },
      prop: "magnifier"
    },
    speaking: {
      head: { r: 2 },
      R: { x: e.sx + 17, y: e.sy + 19, h: -128, hand: "open" },
      face: { mouth: "talk", browL: [-2, 0], browR: [-2, 0], lid: 0.02 }
    },
    gesture: {
      head: { x: 3, r: 5 },
      R: { x: e.sx + 40, y: e.sy - 14, h: -112, hand: "point" },
      face: { mouth: "grin", gaze: [3.4, -0.6], browL: [-2, 0], browR: [-3, 0], lid: 0.02 }
    },
    recommending: {
      head: { r: 6 },
      R: { x: e.sx + 24, y: e.sy + 8, h: -112, hand: "open" },
      face: { mouth: "grin", gaze: [2.8, 0.2], browL: [-2, 0], browR: [-3, 0], lid: 0.05 },
      prop: "card"
    },
    happy: {
      head: { r: -5 },
      R: { x: 13, y: e.sy + 10, h: 158, hand: "relax" },
      L: { x: 13, y: e.sy + 10, h: 158, hand: "relax" },
      face: { mouth: "grin", eyes: "happy", browL: [-3, 0], browR: [-3, 0] },
      fx: "sparkles"
    },
    success: {
      head: { r: 5 },
      R: { x: e.sx + 15, y: e.sy + 6, h: -178, hand: "thumb" },
      face: { mouth: "grin", eyes: "wink", browL: [-3, 0], browR: [0, 0], lid: 0 },
      fx: "check"
    },
    celebrating: {
      root: { y: 1, r: 0 },
      head: { r: 0, y: -1 },
      R: { x: e.sx + 24, y: e.sy - 40, h: -165, hand: "open" },
      L: { x: e.sx + 24, y: e.sy - 40, h: -165, hand: "open" },
      face: { mouth: "laugh", eyes: "happy", browL: [-5, 0], browR: [-5, 0] },
      fx: "confetti"
    },
    empathy: {
      head: { x: -2, y: 2, r: -9 },
      R: { x: 7, y: t - 4, h: 98, hand: "relax" },
      face: { mouth: "soft", browL: [-1, 13], browR: [-1, 13], lid: 0.2, gaze: [0, 0.6] },
      fx: "heart"
    },
    uncertain: {
      head: { x: -2, r: -10 },
      shrug: -5,
      R: { x: e.sx + 27, y: e.sy + 19, h: -118, hand: "open" },
      L: { x: e.sx + 27, y: e.sy + 19, h: -118, hand: "open" },
      face: { mouth: "skew", gaze: [2.6, -1.8], browL: [1, 9], browR: [-6, 3], lid: 0.06 },
      fx: "question"
    },
    apologising: {
      root: { y: 2, r: 0 },
      head: { y: 8, r: -4 },
      R: { x: 3, y: t - 6, h: 172, hand: "relax" },
      L: { x: 3, y: t - 6, h: 172, hand: "relax" },
      face: { mouth: "sad", eyes: "closed", browL: [1, 16], browR: [1, 16] }
    }
  };
}
const yt = /* @__PURE__ */ new WeakMap();
function Wt(e, t) {
  var p, f, m;
  let s = yt.get(e);
  s || yt.set(e, s = /* @__PURE__ */ new Map());
  let r = s.get(t);
  if (r) return r;
  const { m: i } = e, o = Ln(i), l = ((p = e.poses) == null ? void 0 : p.call(e, i)) ?? {}, a = { x: i.sx + 9, y: i.sy + i.l1 + i.l2 - 6, h: -4, hand: "relax" }, c = o[t] ?? {}, h = l[t] ?? {}, d = {
    ...c,
    ...h,
    root: { ...c.root, ...h.root },
    head: { ...c.head, ...h.head },
    face: { ...c.face, ...h.face },
    R: { ...(f = l.idle) == null ? void 0 : f.R, ...c.R, ...h.R },
    L: { ...(m = l.idle) == null ? void 0 : m.L, ...c.L, ...h.L }
  };
  return r = wn(d, a), s.set(t, r), r;
}
const kt = 180 / Math.PI, xt = (e) => ((e + 180) % 360 + 360) % 360 - 180;
function An(e, t) {
  const s = t.x - e.sx, r = t.y - e.sy, i = e.l1 + e.l2 - 0.5, o = Math.min(i, Math.max(Math.abs(e.l1 - e.l2) + 2, Math.hypot(s, r))), l = Math.atan2(r, s), a = Math.acos((e.l1 ** 2 + o ** 2 - e.l2 ** 2) / (2 * e.l1 * o)), c = [l + a, l - a].map((m) => ({ x: Math.cos(m) * e.l1, y: Math.sin(m) * e.l1 })).sort((m, g) => g.y + g.x * 0.6 - (m.y + m.x * 0.6))[0], h = Math.cos(l) * o - c.x, d = Math.sin(l) * o - c.y, p = Math.atan2(-c.x, c.y) * kt, f = Math.atan2(-h, d) * kt;
  return [p, xt(f - p), xt(t.h - f)];
}
const ue = /* @__PURE__ */ new Set();
let Oe = !1, Zt = 0, Bt = 0;
function $n() {
  Oe = !1;
  for (const e of ue) {
    if (e.classList.contains("nexa-paused")) continue;
    const t = e.getBoundingClientRect(), s = Zt - (t.left + t.width / 2), r = Bt - (t.top + t.height * 0.3), i = Math.hypot(s, r) || 1, o = Math.min(1, i / 260);
    e.style.setProperty("--nx-gx", (s / i * 2.6 * o).toFixed(2)), e.style.setProperty("--nx-gy", (r / i * 2.2 * o).toFixed(2));
  }
}
function Mt(e) {
  Zt = e.clientX, Bt = e.clientY, !Oe && (Oe = !0, requestAnimationFrame($n));
}
function vn(e) {
  ue.size === 0 && window.addEventListener("pointermove", Mt, { passive: !0 }), ue.add(e);
  const t = typeof IntersectionObserver > "u" ? null : new IntersectionObserver(([s]) => {
    e.classList.toggle("nexa-paused", !s.isIntersecting);
  });
  return t == null || t.observe(e), () => {
    t == null || t.disconnect(), ue.delete(e), ue.size === 0 && window.removeEventListener("pointermove", Mt);
  };
}
const Sn = 80, En = [-156, -16, 312];
function Fn({ character: e, state: t, size: s = 72, reducedMotion: r = !1, view: i = "auto" }) {
  var D, Z, z, te, H;
  const o = tn().replace(/[^\w-]/g, ""), l = j(null), a = $e[e.id] ?? $e.alex, c = i === "bust" || i === "auto" && s < Sn, h = c ? In(a, t) : Wt(a, t);
  P(() => {
    if (!(!l.current || r))
      return vn(l.current);
  }, [r]);
  const d = {
    p: e.palette,
    pose: h,
    state: t,
    id: (K) => `nx${o}-${K}`,
    url: (K) => `url(#nx${o}-${K})`
  }, [p, f, m] = c ? a.bust : a.full ?? En, g = `nexa-char nexa-char--${e.style} nexa-char--${e.id} nexa-state--${t}${a.floats ? " nexa-char--floats" : ""}${c ? " nexa-char--bust" : ""}${r ? " nexa-reduced-motion" : ""}`, M = {
    width: s,
    height: s,
    "--nx-move": `${a.tempo.move}ms`,
    "--nx-ease": a.tempo.ease,
    "--nx-breathe": `${a.tempo.breathe}ms`
  }, { m: A } = a, Q = e.palette.cue ?? e.palette.primary;
  return /* @__PURE__ */ n("div", { ref: l, className: g, style: M, "aria-hidden": "true", children: /* @__PURE__ */ u("svg", { viewBox: `${p} ${f} ${m} ${m}`, width: s, height: s, focusable: "false", children: [
    /* @__PURE__ */ n("defs", { children: (D = a.defs) == null ? void 0 : D.call(a, d) }),
    !c && /* @__PURE__ */ n("ellipse", { className: "nx-shadow", cx: "0", cy: a.full && a.floats ? a.full[1] + a.full[2] - 12 : 288, rx: a.floats ? 30 : 46, ry: a.floats ? 4 : 6, fill: "#141a2e", opacity: "0.16" }),
    /* @__PURE__ */ n("g", { className: "nx-stage", children: /* @__PURE__ */ n(ne, { y: 200, ty: h.root.y, r: h.root.r, children: /* @__PURE__ */ n("g", { transform: "translate(0 -200)", children: /* @__PURE__ */ u("g", { className: "nx-bounce", children: [
      /* @__PURE__ */ n("g", { className: "nx-breathe", children: (Z = a.back) == null ? void 0 : Z.call(a, d) }),
      a.headBack && /* @__PURE__ */ n(bt, { art: a, pose: h, children: a.headBack(d) }),
      (z = a.legs) == null ? void 0 : z.call(a, d),
      /* @__PURE__ */ u("g", { className: "nx-breathe", children: [
        (te = a.torso) == null ? void 0 : te.call(a, d),
        /* @__PURE__ */ n(bt, { art: a, pose: h, children: a.head(d) }),
        /* @__PURE__ */ u(ne, { r: 0, ty: h.shrug, children: [
          /* @__PURE__ */ n("g", { transform: "scale(-1 1)", children: /* @__PURE__ */ n(wt, { art: a, c: d, side: "L" }) }),
          /* @__PURE__ */ n(wt, { art: a, c: d, side: "R" })
        ] }),
        (H = a.front) == null ? void 0 : H.call(a, d)
      ] }),
      h.prop === "card" && /* @__PURE__ */ n(an, { sx: A.sx, sy: A.sy, color: Q }),
      /* @__PURE__ */ n(rn, { cue: a.cue, fx: h.fx, hw: A.hw, ear: A.ear, sx: A.sx, sy: A.sy, color: Q, maxX: c ? m * 0.33 : void 0 }, t)
    ] }) }) }) })
  ] }) });
}
function In(e, t) {
  const s = Wt(e, t);
  if (t !== "greeting") return s;
  const r = e.bust[2] * 0.33;
  return { ...s, head: { ...s.head, x: -4, r: -4 }, R: { ...s.R, x: Math.min(s.R.x, r), y: Math.min(s.R.y, e.m.sy - 32), h: -176 } };
}
function Ct({ size: e = 48, ...t }) {
  const [s, r] = ($e[t.character.id] ?? $e.alex).backdrop;
  return /* @__PURE__ */ n(
    "span",
    {
      className: "nexa-avatar",
      style: { width: e, height: e, background: `linear-gradient(160deg, ${s}, ${r})`, "--nx-radius": `${e / 2}px` },
      children: /* @__PURE__ */ n(Fn, { ...t, size: e, view: "bust" })
    }
  );
}
function bt({ art: e, pose: t, children: s }) {
  const { x: r, y: i, r: o } = t.head;
  return /* @__PURE__ */ n(ne, { y: e.m.neck, tx: r, ty: i, r: o, children: /* @__PURE__ */ n("g", { className: "nx-head", children: /* @__PURE__ */ n("g", { transform: `translate(0 ${-e.m.neck})`, children: s }) }) });
}
function wt({ art: e, c: t, side: s }) {
  var c, h;
  const { m: r } = e, i = t.pose[s], [o, l, a] = An(r, i);
  return /* @__PURE__ */ n(ne, { x: r.sx, y: r.sy, r: o, className: "nx-arm", children: /* @__PURE__ */ u("g", { className: `nx-upper nx-upper--${s}`, children: [
    (c = e.upperArm) == null ? void 0 : c.call(e, t),
    /* @__PURE__ */ n(ne, { y: r.l1, r: l, className: "nx-arm", children: /* @__PURE__ */ u("g", { className: `nx-fore nx-fore--${s}`, children: [
      /* @__PURE__ */ u(ne, { y: r.l2, r: a, className: "nx-arm", children: [
        s === "R" && /* @__PURE__ */ n(on, { prop: t.pose.prop }),
        e.hand(t, i.hand)
      ] }),
      (h = e.foreArm) == null ? void 0 : h.call(e, t)
    ] }) })
  ] }) });
}
const Rn = [
  "entering",
  "idle",
  "greeting",
  "listening",
  "thinking",
  "searching",
  "loading",
  "speaking",
  "gesture",
  "recommending",
  "happy",
  "success",
  "celebrating",
  "empathy",
  "uncertain",
  "apologising",
  "exiting"
];
function Nn(e, t) {
  return Rn.includes(t) ? e !== "exiting" || t === "entering" || t === "idle" || t === "greeting" : !1;
}
function We(e) {
  return Math.min(6e3, Math.max(1800, e.length * 45));
}
class Qn {
  constructor(t = {}) {
    this.state = "entering", this.listeners = /* @__PURE__ */ new Set(), this.timer = null, this.idleTimer = null, this.reducedMotion = !!t.reducedMotion;
  }
  getState() {
    return this.state;
  }
  subscribe(t) {
    return this.listeners.add(t), () => this.listeners.delete(t);
  }
  /** Request a transition. Invalid transitions fall back to "idle" rather than throwing,
   * so a bad call from the intelligence layer never freezes the character. */
  transition(t, s) {
    const r = Nn(this.state, t) ? t : "idle";
    this.state = r;
    for (const i of this.listeners) i(r);
    this.timer && clearTimeout(this.timer), s && r !== "idle" && (this.timer = setTimeout(() => this.transition("idle"), s));
  }
  /** Starts the ambient idle loop (breathing/blink handled in CSS; this only
   * nudges an occasional subtle gesture so the character doesn't look frozen). */
  startIdleLoop(t) {
    this.reducedMotion || (this.idleTimer && clearInterval(this.idleTimer), this.idleTimer = setInterval(() => {
      this.state === "idle" && (t == null || t());
    }, 9e3));
  }
  stop() {
    this.timer && clearTimeout(this.timer), this.idleTimer && clearInterval(this.idleTimer), this.listeners.clear();
  }
}
function be(e) {
  switch (e) {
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
function q(e) {
  return Array.isArray ? Array.isArray(e) : Vt(e) === "[object Array]";
}
function _n(e) {
  if (typeof e == "string") return e;
  if (typeof e == "bigint") return e.toString();
  const t = e + "";
  return t == "0" && 1 / e == -1 / 0 ? "-0" : t;
}
function Ve(e) {
  return e == null ? "" : _n(e);
}
function _(e) {
  return typeof e == "string";
}
function Le(e) {
  return typeof e == "number";
}
function Tn(e) {
  return e === !0 || e === !1 || Dn(e) && Vt(e) == "[object Boolean]";
}
function Ot(e) {
  return typeof e == "object";
}
function Dn(e) {
  return Ot(e) && e !== null;
}
function O(e) {
  return e != null;
}
function we(e) {
  return !e.trim().length;
}
function Vt(e) {
  return e == null ? e === void 0 ? "[object Undefined]" : "[object Null]" : Object.prototype.toString.call(e);
}
const Hn = "Incorrect 'index' type", Pe = "Invalid doc index: must be a non-negative integer within the bounds of the docs array", Wn = (e) => `Invalid value for key ${e}`, Zn = (e) => `Pattern length exceeds max of ${e}.`, Bn = (e) => `Missing ${e} property in key`, On = (e) => `Property 'weight' in key '${e}' must be a positive integer`, Vn = "Fuse.match does not support useTokenSearch: token search requires corpus-level statistics (df, fieldCount) that a one-off string comparison does not have. Use new Fuse(...).search(...) instead.", Lt = Object.prototype.hasOwnProperty;
var Pn = class {
  constructor(e) {
    this._keys = [], this._keyMap = {};
    let t = 0;
    e.forEach((s) => {
      const r = Pt(s);
      this._keys.push(r), this._keyMap[r.id] = r, t += r.weight;
    }), this._keys.forEach((s) => {
      s.weight /= t;
    });
  }
  get(e) {
    return this._keyMap[e];
  }
  keys() {
    return this._keys;
  }
  toJSON() {
    return JSON.stringify(this._keys);
  }
};
function Pt(e) {
  let t = null, s = null, r = null, i = 1, o = null;
  if (_(e) || q(e))
    r = e, t = At(e), s = Ae(e);
  else {
    if (!Lt.call(e, "name")) throw new Error(Bn("name"));
    const l = e.name;
    if (r = l, Lt.call(e, "weight") && e.weight !== void 0 && (i = e.weight, i <= 0))
      throw new Error(On(Ae(l)));
    t = At(l), s = Ae(l), o = e.getFn ?? null;
  }
  return {
    path: t,
    id: s,
    weight: i,
    src: r,
    getFn: o
  };
}
function At(e) {
  return q(e) ? e : e.split(".");
}
function Ae(e) {
  return q(e) ? e.join(".") : e;
}
function zn(e, t) {
  const s = [];
  let r = !1;
  const i = (o, l, a, c) => {
    if (O(o))
      if (!l[a]) s.push(c !== void 0 ? {
        v: o,
        i: c
      } : o);
      else {
        const h = o[l[a]];
        if (!O(h)) return;
        if (a === l.length - 1 && (_(h) || Le(h) || Tn(h) || typeof h == "bigint")) s.push(c !== void 0 ? {
          v: Ve(h),
          i: c
        } : Ve(h));
        else if (q(h)) {
          r = !0;
          for (let d = 0, p = h.length; d < p; d += 1) i(h[d], l, a + 1, d);
        } else l.length && i(h, l, a + 1, c);
      }
  };
  return i(e, _(t) ? t.split(".") : t, 0), r ? s : s[0];
}
const jn = {
  includeMatches: !1,
  findAllMatches: !1,
  minMatchCharLength: 1
}, Un = {
  isCaseSensitive: !1,
  ignoreDiacritics: !1,
  includeScore: !1,
  keys: [],
  shouldSort: !0,
  sortFn: (e, t) => e.score === t.score ? e.idx < t.idx ? -1 : 1 : e.score < t.score ? -1 : 1
}, Kn = {
  location: 0,
  threshold: 0.6,
  distance: 100
}, Gn = {
  useExtendedSearch: !1,
  useTokenSearch: !1,
  tokenize: void 0,
  tokenMatch: "any",
  getFn: zn,
  ignoreLocation: !1,
  ignoreFieldNorm: !1,
  fieldNormWeight: 1
}, k = Object.freeze({
  ...Un,
  ...jn,
  ...Kn,
  ...Gn
});
function Jn(e) {
  return e >= 9 && e <= 13 || e === 32 || e === 160;
}
function Yn(e = 1, t = 3) {
  const s = /* @__PURE__ */ new Map(), r = Math.pow(10, t);
  return {
    get(i) {
      let o = 0, l = !1;
      for (let c = 0; c < i.length; c++) Jn(i.charCodeAt(c)) ? l = !1 : l || (o++, l = !0);
      if (o === 0 && (o = 1), s.has(o)) return s.get(o);
      const a = Math.round(r / Math.pow(o, 0.5 * e)) / r;
      return s.set(o, a), a;
    },
    clear() {
      s.clear();
    }
  };
}
var tt = class {
  constructor({ getFn: e = k.getFn, fieldNormWeight: t = k.fieldNormWeight } = {}) {
    this.norm = Yn(t, 3), this.getFn = e, this.isCreated = !1, this.docs = [], this.keys = [], this._keysMap = {}, this.setIndexRecords();
  }
  setSources(e = []) {
    this.docs = e;
  }
  setIndexRecords(e = []) {
    this.records = e;
  }
  setKeys(e = []) {
    this.keys = e, this._keysMap = {}, e.forEach((t, s) => {
      this._keysMap[t.id] = s;
    });
  }
  create() {
    if (this.isCreated || !this.docs.length) return;
    this.isCreated = !0;
    const e = this.docs.length;
    this.records = new Array(e);
    let t = 0;
    if (_(this.docs[0])) for (let s = 0; s < e; s++) {
      const r = this._createStringRecord(this.docs[s], s);
      r && (this.records[t++] = r);
    }
    else for (let s = 0; s < e; s++) this.records[t++] = this._createObjectRecord(this.docs[s], s);
    this.records.length = t, this.norm.clear();
  }
  add(e, t) {
    if (!Number.isInteger(t) || t < 0) throw new Error(Pe);
    if (_(e)) {
      const r = this._createStringRecord(e, t);
      return r && this.records.push(r), r;
    }
    const s = this._createObjectRecord(e, t);
    return this.records.push(s), s;
  }
  removeAt(e) {
    if (!Number.isInteger(e) || e < 0) throw new Error(Pe);
    for (let t = 0, s = this.records.length; t < s; t += 1) if (this.records[t].i === e) {
      this.records.splice(t, 1);
      break;
    }
    for (let t = 0, s = this.records.length; t < s; t += 1) this.records[t].i > e && (this.records[t].i -= 1);
  }
  removeAll(e) {
    const t = /* @__PURE__ */ new Set();
    for (const r of e) Number.isInteger(r) && r >= 0 && t.add(r);
    if (t.size === 0) return;
    this.records = this.records.filter((r) => !t.has(r.i));
    const s = Array.from(t).sort((r, i) => r - i);
    for (const r of this.records) {
      let i = 0, o = s.length;
      for (; i < o; ) {
        const l = i + o >>> 1;
        s[l] < r.i ? i = l + 1 : o = l;
      }
      r.i -= i;
    }
  }
  getValueForItemAtKeyId(e, t) {
    return e[this._keysMap[t]];
  }
  size() {
    return this.records.length;
  }
  _createStringRecord(e, t) {
    return !O(e) || we(e) ? null : {
      v: e,
      i: t,
      n: this.norm.get(e)
    };
  }
  _createObjectRecord(e, t) {
    const s = {
      i: t,
      $: {}
    };
    for (let r = 0, i = this.keys.length; r < i; r++) {
      const o = this.keys[r], l = o.getFn ? o.getFn(e) : this.getFn(e, o.path);
      if (O(l)) {
        if (q(l)) {
          const a = [];
          for (let c = 0, h = l.length; c < h; c += 1) {
            const d = l[c];
            if (O(d)) {
              if (_(d)) {
                if (!we(d)) {
                  const p = {
                    v: d,
                    i: c,
                    n: this.norm.get(d)
                  };
                  a.push(p);
                }
              } else if (O(d.v)) {
                const p = _(d.v) ? d.v : Ve(d.v);
                if (!we(p)) {
                  const f = {
                    v: p,
                    i: d.i,
                    n: this.norm.get(p)
                  };
                  a.push(f);
                }
              }
            }
          }
          s.$[r] = a;
        } else if (_(l) && !we(l)) {
          const a = {
            v: l,
            n: this.norm.get(l)
          };
          s.$[r] = a;
        }
      }
    }
    return s;
  }
  toJSON() {
    return {
      keys: this.keys.map(({ getFn: e, ...t }) => t),
      records: this.records
    };
  }
};
function zt(e, t, { getFn: s = k.getFn, fieldNormWeight: r = k.fieldNormWeight } = {}) {
  const i = new tt({
    getFn: s,
    fieldNormWeight: r
  });
  return i.setKeys(e.map(Pt)), i.setSources(t), i.create(), i;
}
function Xn(e, { getFn: t = k.getFn, fieldNormWeight: s = k.fieldNormWeight } = {}) {
  const { keys: r, records: i } = e, o = new tt({
    getFn: t,
    fieldNormWeight: s
  });
  return o.setKeys(r), o.setIndexRecords(i), o;
}
function qn(e = [], t = k.minMatchCharLength) {
  const s = [];
  let r = -1, i = -1, o = 0;
  for (let l = e.length; o < l; o += 1) {
    const a = e[o];
    a && r === -1 ? r = o : !a && r !== -1 && (i = o - 1, i - r + 1 >= t && s.push([r, i]), r = -1);
  }
  return e[o - 1] && o - r >= t && s.push([r, o - 1]), s;
}
function es(e, t, s, { location: r = k.location, distance: i = k.distance, threshold: o = k.threshold, findAllMatches: l = k.findAllMatches, minMatchCharLength: a = k.minMatchCharLength, includeMatches: c = k.includeMatches, ignoreLocation: h = k.ignoreLocation } = {}) {
  if (t.length > 32) throw new Error(Zn(32));
  const d = t.length, p = e.length, f = Math.max(0, Math.min(r, p));
  let m = o, g = f;
  const M = (v, R) => {
    const F = v / d;
    if (h) return F;
    const T = Math.abs(f - R);
    return i ? F + T / i : T ? 1 : F;
  }, A = a > 1 || c, Q = A ? Array(p) : [];
  let D;
  for (; (D = e.indexOf(t, g)) > -1; ) {
    const v = M(0, D);
    if (m = Math.min(v, m), g = D + d, A) {
      let R = 0;
      for (; R < d; )
        Q[D + R] = 1, R += 1;
    }
  }
  g = -1;
  let Z = [], z = 1, te = 0, H = d + p;
  const K = 1 << d - 1;
  for (let v = 0; v < d; v += 1) {
    let R = 0, F = H;
    for (; R < F; )
      M(v, f + F) <= m ? R = F : H = F, F = Math.floor((H - R) / 2 + R);
    H = F;
    let T = Math.max(1, f - F + 1);
    const G = l ? p : Math.min(f + F, p) + d, B = Array(G + 2);
    B[G + 1] = (1 << v) - 1;
    for (let L = G; L >= T; L -= 1) {
      const ie = L - 1, Ne = s[e[ie]];
      if (B[L] = (B[L + 1] << 1 | 1) & Ne, v && (B[L] |= (Z[L + 1] | Z[L]) << 1 | 1 | Z[L + 1]), B[L] & K && (z = M(v, ie), z <= m)) {
        if (m = z, g = ie, te = v, g <= f) break;
        T = Math.max(1, 2 * f - g);
      }
    }
    if (M(v + 1, f) > m) break;
    Z = B;
  }
  if (A && g >= 0) {
    const v = Math.min(p - 1, g + d - 1 + te);
    for (let R = g; R <= v; R += 1) s[e[R]] && (Q[R] = 1);
  }
  const re = {
    isMatch: g >= 0,
    score: Math.max(1e-3, z)
  };
  if (A) {
    const v = qn(Q, a);
    v.length ? c && (re.indices = v) : re.isMatch = !1;
  }
  return re;
}
function ts(e) {
  const t = {};
  for (let s = 0, r = e.length; s < r; s += 1) {
    const i = e.charAt(s);
    t[i] = (t[i] || 0) | 1 << r - s - 1;
  }
  return t;
}
function nt(e) {
  if (e.length <= 1) return e;
  e.sort((s, r) => s[0] - r[0] || s[1] - r[1]);
  const t = [e[0]];
  for (let s = 1, r = e.length; s < r; s += 1) {
    const i = t[t.length - 1], o = e[s];
    o[0] <= i[1] + 1 ? i[1] = Math.max(i[1], o[1]) : t.push(o);
  }
  return t;
}
const jt = {
  ł: "l",
  Ł: "L",
  đ: "d",
  Đ: "D",
  ø: "o",
  Ø: "O",
  ħ: "h",
  Ħ: "H",
  ŧ: "t",
  Ŧ: "T",
  ı: "i",
  ß: "ss"
}, ns = new RegExp("[" + Object.keys(jt).join("") + "]", "g"), me = typeof String.prototype.normalize == "function" ? (e) => e.normalize("NFD").replace(/[\u0300-\u036F\u0483-\u0489\u0591-\u05BD\u05BF\u05C1\u05C2\u05C4\u05C5\u05C7\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06DC\u06DF-\u06E4\u06E7\u06E8\u06EA-\u06ED\u0711\u0730-\u074A\u07A6-\u07B0\u07EB-\u07F3\u07FD\u0816-\u0819\u081B-\u0823\u0825-\u0827\u0829-\u082D\u0859-\u085B\u08D3-\u08E1\u08E3-\u0903\u093A-\u093C\u093E-\u094F\u0951-\u0957\u0962\u0963\u0981-\u0983\u09BC\u09BE-\u09C4\u09C7\u09C8\u09CB-\u09CD\u09D7\u09E2\u09E3\u09FE\u0A01-\u0A03\u0A3C\u0A3E-\u0A42\u0A47\u0A48\u0A4B-\u0A4D\u0A51\u0A70\u0A71\u0A75\u0A81-\u0A83\u0ABC\u0ABE-\u0AC5\u0AC7-\u0AC9\u0ACB-\u0ACD\u0AE2\u0AE3\u0AFA-\u0AFF\u0B01-\u0B03\u0B3C\u0B3E-\u0B44\u0B47\u0B48\u0B4B-\u0B4D\u0B56\u0B57\u0B62\u0B63\u0B82\u0BBE-\u0BC2\u0BC6-\u0BC8\u0BCA-\u0BCD\u0BD7\u0C00-\u0C04\u0C3E-\u0C44\u0C46-\u0C48\u0C4A-\u0C4D\u0C55\u0C56\u0C62\u0C63\u0C81-\u0C83\u0CBC\u0CBE-\u0CC4\u0CC6-\u0CC8\u0CCA-\u0CCD\u0CD5\u0CD6\u0CE2\u0CE3\u0D00-\u0D03\u0D3B\u0D3C\u0D3E-\u0D44\u0D46-\u0D48\u0D4A-\u0D4D\u0D57\u0D62\u0D63\u0D82\u0D83\u0DCA\u0DCF-\u0DD4\u0DD6\u0DD8-\u0DDF\u0DF2\u0DF3\u0E31\u0E34-\u0E3A\u0E47-\u0E4E\u0EB1\u0EB4-\u0EB9\u0EBB\u0EBC\u0EC8-\u0ECD\u0F18\u0F19\u0F35\u0F37\u0F39\u0F3E\u0F3F\u0F71-\u0F84\u0F86\u0F87\u0F8D-\u0F97\u0F99-\u0FBC\u0FC6\u102B-\u103E\u1056-\u1059\u105E-\u1060\u1062-\u1064\u1067-\u106D\u1071-\u1074\u1082-\u108D\u108F\u109A-\u109D\u135D-\u135F\u1712-\u1714\u1732-\u1734\u1752\u1753\u1772\u1773\u17B4-\u17D3\u17DD\u180B-\u180D\u1885\u1886\u18A9\u1920-\u192B\u1930-\u193B\u1A17-\u1A1B\u1A55-\u1A5E\u1A60-\u1A7C\u1A7F\u1AB0-\u1ABE\u1B00-\u1B04\u1B34-\u1B44\u1B6B-\u1B73\u1B80-\u1B82\u1BA1-\u1BAD\u1BE6-\u1BF3\u1C24-\u1C37\u1CD0-\u1CD2\u1CD4-\u1CE8\u1CED\u1CF2-\u1CF4\u1CF7-\u1CF9\u1DC0-\u1DF9\u1DFB-\u1DFF\u20D0-\u20F0\u2CEF-\u2CF1\u2D7F\u2DE0-\u2DFF\u302A-\u302F\u3099\u309A\uA66F-\uA672\uA674-\uA67D\uA69E\uA69F\uA6F0\uA6F1\uA802\uA806\uA80B\uA823-\uA827\uA880\uA881\uA8B4-\uA8C5\uA8E0-\uA8F1\uA8FF\uA926-\uA92D\uA947-\uA953\uA980-\uA983\uA9B3-\uA9C0\uA9E5\uAA29-\uAA36\uAA43\uAA4C\uAA4D\uAA7B-\uAA7D\uAAB0\uAAB2-\uAAB4\uAAB7\uAAB8\uAABE\uAABF\uAAC1\uAAEB-\uAAEF\uAAF5\uAAF6\uABE3-\uABEA\uABEC\uABED\uFB1E\uFE00-\uFE0F\uFE20-\uFE2F]/g, "").replace(ns, (t) => jt[t]) : (e) => e;
var st = class {
  constructor(e, { location: t = k.location, threshold: s = k.threshold, distance: r = k.distance, includeMatches: i = k.includeMatches, findAllMatches: o = k.findAllMatches, minMatchCharLength: l = k.minMatchCharLength, isCaseSensitive: a = k.isCaseSensitive, ignoreDiacritics: c = k.ignoreDiacritics, ignoreLocation: h = k.ignoreLocation } = {}) {
    if (this.options = {
      location: t,
      threshold: s,
      distance: r,
      includeMatches: i,
      findAllMatches: o,
      minMatchCharLength: l,
      isCaseSensitive: a,
      ignoreDiacritics: c,
      ignoreLocation: h
    }, e = a ? e : e.toLowerCase(), e = c ? me(e) : e, this.pattern = e, this.chunks = [], !this.pattern.length) return;
    const d = (f, m) => {
      this.chunks.push({
        pattern: f,
        alphabet: ts(f),
        startIndex: m
      });
    }, p = this.pattern.length;
    if (p > 32) {
      let f = 0;
      const m = p % 32, g = p - m;
      for (; f < g; )
        d(this.pattern.substr(f, 32), f), f += 32;
      if (m) {
        const M = p - 32;
        d(this.pattern.substr(M), M);
      }
    } else d(this.pattern, 0);
  }
  searchIn(e) {
    const { isCaseSensitive: t, ignoreDiacritics: s, includeMatches: r } = this.options;
    if (e = t ? e : e.toLowerCase(), e = s ? me(e) : e, this.pattern === e) {
      if (e.length < this.options.minMatchCharLength) return {
        isMatch: !1,
        score: 1
      };
      const g = {
        isMatch: !0,
        score: 0
      };
      return r && (g.indices = [[0, e.length - 1]]), g;
    }
    const { location: i, distance: o, threshold: l, findAllMatches: a, minMatchCharLength: c, ignoreLocation: h } = this.options, d = [];
    let p = 0, f = !1;
    this.chunks.forEach(({ pattern: g, alphabet: M, startIndex: A }) => {
      const { isMatch: Q, score: D, indices: Z } = es(e, g, M, {
        location: i + A,
        distance: o,
        threshold: l,
        findAllMatches: a,
        minMatchCharLength: c,
        includeMatches: r,
        ignoreLocation: h
      });
      Q && (f = !0), p += D, Q && Z && d.push(...Z);
    });
    const m = {
      isMatch: f,
      score: f ? p / this.chunks.length : 1
    };
    return f && r && (m.indices = nt(d)), m;
  }
};
const ss = /* @__PURE__ */ new Set(["fuzzy", "include"]);
function rs(e) {
  return e.startsWith("inverse");
}
const ze = [
  {
    type: "exact",
    multiRegex: /^="(.*)"$/,
    singleRegex: /^=(.*)$/,
    create: (e) => ({
      type: "exact",
      search(t) {
        const s = t === e;
        return {
          isMatch: s,
          score: s ? 0 : 1,
          indices: [0, e.length - 1]
        };
      }
    })
  },
  {
    type: "include",
    multiRegex: /^'"(.*)"$/,
    singleRegex: /^'(.*)$/,
    create: (e) => ({
      type: "include",
      search(t) {
        let s = 0, r;
        const i = [], o = e.length;
        for (; (r = t.indexOf(e, s)) > -1; )
          s = r + o, i.push([r, s - 1]);
        const l = !!i.length;
        return {
          isMatch: l,
          score: l ? 0 : 1,
          indices: i
        };
      }
    })
  },
  {
    type: "prefix-exact",
    multiRegex: /^\^"(.*)"$/,
    singleRegex: /^\^(.*)$/,
    create: (e) => ({
      type: "prefix-exact",
      search(t) {
        const s = t.startsWith(e);
        return {
          isMatch: s,
          score: s ? 0 : 1,
          indices: [0, e.length - 1]
        };
      }
    })
  },
  {
    type: "inverse-prefix-exact",
    multiRegex: /^!\^"(.*)"$/,
    singleRegex: /^!\^(.*)$/,
    create: (e) => ({
      type: "inverse-prefix-exact",
      search(t) {
        const s = !t.startsWith(e);
        return {
          isMatch: s,
          score: s ? 0 : 1,
          indices: [0, t.length - 1]
        };
      }
    })
  },
  {
    type: "inverse-suffix-exact",
    multiRegex: /^!"(.*)"\$$/,
    singleRegex: /^!(.*)\$$/,
    create: (e) => ({
      type: "inverse-suffix-exact",
      search(t) {
        const s = !t.endsWith(e);
        return {
          isMatch: s,
          score: s ? 0 : 1,
          indices: [0, t.length - 1]
        };
      }
    })
  },
  {
    type: "suffix-exact",
    multiRegex: /^"(.*)"\$$/,
    singleRegex: /^(.*)\$$/,
    create: (e) => ({
      type: "suffix-exact",
      search(t) {
        const s = t.endsWith(e);
        return {
          isMatch: s,
          score: s ? 0 : 1,
          indices: [t.length - e.length, t.length - 1]
        };
      }
    })
  },
  {
    type: "inverse-exact",
    multiRegex: /^!"(.*)"$/,
    singleRegex: /^!(.*)$/,
    create: (e) => ({
      type: "inverse-exact",
      search(t) {
        const s = t.indexOf(e) === -1;
        return {
          isMatch: s,
          score: s ? 0 : 1,
          indices: [0, t.length - 1]
        };
      }
    })
  },
  {
    type: "fuzzy",
    multiRegex: /^"(.*)"$/,
    singleRegex: /^(.*)$/,
    create: (e, t = {}) => {
      const s = new st(e, {
        location: t.location ?? k.location,
        threshold: t.threshold ?? k.threshold,
        distance: t.distance ?? k.distance,
        includeMatches: t.includeMatches ?? k.includeMatches,
        findAllMatches: t.findAllMatches ?? k.findAllMatches,
        minMatchCharLength: t.minMatchCharLength ?? k.minMatchCharLength,
        isCaseSensitive: t.isCaseSensitive ?? k.isCaseSensitive,
        ignoreDiacritics: t.ignoreDiacritics ?? k.ignoreDiacritics,
        ignoreLocation: t.ignoreLocation ?? k.ignoreLocation
      });
      return {
        type: "fuzzy",
        search(r) {
          return s.searchIn(r);
        }
      };
    }
  }
], $t = ze.length, is = "\0", os = "|";
function as(e) {
  const t = [], s = e.length;
  let r = 0;
  for (; r < s; ) {
    for (; r < s && e[r] === " "; ) r++;
    if (r >= s) break;
    let i = r;
    for (; i < s && e[i] !== " " && e[i] !== '"'; ) i++;
    if (i < s && e[i] === '"') {
      for (i++; i < s; ) {
        if (e[i] === '"') {
          const o = i + 1;
          if (o >= s || e[o] === " ") {
            i++;
            break;
          }
          if (e[o] === "$" && (o + 1 >= s || e[o + 1] === " ")) {
            i += 2;
            break;
          }
        }
        i++;
      }
      t.push(e.substring(r, i)), r = i;
    } else {
      for (; i < s && e[i] !== " "; ) i++;
      t.push(e.substring(r, i)), r = i;
    }
  }
  return t;
}
function vt(e, t) {
  const s = e.match(t);
  return s ? s[1] : null;
}
function ls(e, t = {}) {
  return e.replace(/\\\|/g, is).split(os).map((s) => {
    const r = as(s.replace(/\u0000/g, "|").trim()).filter((o) => o && !!o.trim()), i = [];
    for (let o = 0, l = r.length; o < l; o += 1) {
      const a = r[o];
      let c = !1, h = -1;
      for (; !c && ++h < $t; ) {
        const d = ze[h], p = vt(a, d.multiRegex);
        p && (i.push(d.create(p, t)), c = !0);
      }
      if (!c)
        for (h = -1; ++h < $t; ) {
          const d = ze[h], p = vt(a, d.singleRegex);
          if (p) {
            i.push(d.create(p, t));
            break;
          }
        }
    }
    return i;
  });
}
var cs = class {
  constructor(e, { isCaseSensitive: t = k.isCaseSensitive, ignoreDiacritics: s = k.ignoreDiacritics, includeMatches: r = k.includeMatches, minMatchCharLength: i = k.minMatchCharLength, ignoreLocation: o = k.ignoreLocation, findAllMatches: l = k.findAllMatches, location: a = k.location, threshold: c = k.threshold, distance: h = k.distance } = {}) {
    this.query = null, this.options = {
      isCaseSensitive: t,
      ignoreDiacritics: s,
      includeMatches: r,
      minMatchCharLength: i,
      findAllMatches: l,
      ignoreLocation: o,
      location: a,
      threshold: c,
      distance: h
    }, e = t ? e : e.toLowerCase(), e = s ? me(e) : e, this.pattern = e, this.query = ls(this.pattern, this.options);
  }
  static condition(e, t) {
    return t.useExtendedSearch;
  }
  searchIn(e) {
    const t = this.query;
    if (!t) return {
      isMatch: !1,
      score: 1
    };
    const { includeMatches: s, isCaseSensitive: r, ignoreDiacritics: i } = this.options;
    e = r ? e : e.toLowerCase(), e = i ? me(e) : e;
    let o = 0;
    const l = [];
    let a = 0, c = !1;
    for (let h = 0, d = t.length; h < d; h += 1) {
      const p = t[h];
      l.length = 0, o = 0, c = !1;
      for (let f = 0, m = p.length; f < m; f += 1) {
        const g = p[f], { isMatch: M, indices: A, score: Q } = g.search(e);
        if (M)
          o += 1, a += Q, rs(g.type) && (c = !0), s && (ss.has(g.type) ? l.push(...A) : l.push(A));
        else {
          a = 0, o = 0, l.length = 0, c = !1;
          break;
        }
      }
      if (o) {
        const f = {
          isMatch: !0,
          score: a / o
        };
        return c && (f.hasInverse = !0), s && (f.indices = nt(l)), f;
      }
    }
    return {
      isMatch: !1,
      score: 1
    };
  }
};
const je = [];
function rt(...e) {
  je.push(...e);
}
function ve(e, t) {
  for (let s = 0, r = je.length; s < r; s += 1) {
    const i = je[s];
    if (i.condition(e, t)) return new i(e, t);
  }
  return new st(e, t);
}
const Se = {
  AND: "$and",
  OR: "$or"
}, Ue = {
  PATH: "$path",
  PATTERN: "$val"
}, Ke = (e) => !!(e[Se.AND] || e[Se.OR]), hs = (e) => !!e[Ue.PATH], ds = (e) => !q(e) && Ot(e) && !Ke(e), St = (e) => ({ [Se.AND]: Object.keys(e).map((t) => ({ [t]: e[t] })) });
function Ut(e, t, { auto: s = !0 } = {}) {
  const r = (i) => {
    if (_(i)) {
      const c = {
        keyId: null,
        pattern: i
      };
      return s && (c.searcher = ve(i, t)), c;
    }
    const o = Object.keys(i), l = hs(i);
    if (!l && o.length > 1 && !Ke(i)) return r(St(i));
    if (ds(i)) {
      const c = l ? i[Ue.PATH] : o[0], h = l ? i[Ue.PATTERN] : i[c];
      if (!_(h)) throw new Error(Wn(c));
      const d = {
        keyId: Ae(c),
        pattern: h
      };
      return s && (d.searcher = ve(h, t)), d;
    }
    const a = {
      children: [],
      operator: o[0]
    };
    return o.forEach((c) => {
      const h = i[c];
      q(h) && h.forEach((d) => {
        a.children.push(r(d));
      });
    }), a;
  };
  return Ke(e) || (e = St(e)), r(e);
}
function Ge(e, { ignoreFieldNorm: t = k.ignoreFieldNorm }) {
  let s = 1;
  return e.forEach(({ key: r, norm: i, score: o }) => {
    const l = r ? r.weight : null;
    s *= Math.pow(o === 0 && l ? Number.EPSILON : o, (l || 1) * (t ? 1 : i));
  }), s;
}
function fs(e, { ignoreFieldNorm: t = k.ignoreFieldNorm }) {
  e.forEach((s) => {
    s.score = Ge(s.matches, { ignoreFieldNorm: t });
  });
}
var us = class {
  constructor(e, t) {
    this.limit = e, this.heap = [], this.comparator = t;
  }
  get size() {
    return this.heap.length;
  }
  insert(e) {
    this.size < this.limit ? (this.heap.push(e), this._bubbleUp(this.size - 1)) : this.comparator(e, this.heap[0]) < 0 && (this.heap[0] = e, this._sinkDown(0));
  }
  extractSorted() {
    return this.heap.sort(this.comparator);
  }
  _bubbleUp(e) {
    const t = this.heap;
    for (; e > 0; ) {
      const s = e - 1 >> 1;
      if (this.comparator(t[e], t[s]) <= 0) break;
      const r = t[e];
      t[e] = t[s], t[s] = r, e = s;
    }
  }
  _sinkDown(e) {
    const t = this.heap, s = t.length;
    let r = e;
    do {
      e = r;
      const i = 2 * e + 1, o = 2 * e + 2;
      if (i < s && this.comparator(t[i], t[r]) > 0 && (r = i), o < s && this.comparator(t[o], t[r]) > 0 && (r = o), r !== e) {
        const l = t[e];
        t[e] = t[r], t[r] = l;
      }
    } while (r !== e);
  }
};
function ps(e) {
  const t = [];
  return e.matches.forEach((s) => {
    if (!O(s.indices) || !s.indices.length) return;
    const r = {
      indices: s.indices,
      value: s.value
    };
    s.key && (r.key = s.key.id), s.idx > -1 && (r.refIndex = s.idx), t.push(r);
  }), t;
}
function ms(e, t, { includeMatches: s = k.includeMatches, includeScore: r = k.includeScore } = {}) {
  return e.map((i) => {
    const { idx: o } = i, l = {
      item: t[o],
      refIndex: o
    };
    return s && (l.matches = ps(i)), r && (l.score = i.score), l;
  });
}
const gs = /[\p{L}\p{M}\p{N}_]+/gu, Et = /* @__PURE__ */ new WeakSet();
function ys(e) {
  Et.has(e) || (Et.add(e), console.warn(`[Fuse] tokenize regex ${e} lacks the global flag; only the first match per text will be returned. Add the 'g' flag.`));
}
function ks(e) {
  if (typeof e == "function") {
    let t = !1;
    return (s) => {
      const r = e(s);
      if (!t && (t = !0, !Array.isArray(r) || r.some((i) => typeof i != "string")))
        throw new Error(`[Fuse] tokenize function must return string[]; received ${Array.isArray(r) ? "array containing non-strings" : typeof r}.`);
      return r;
    };
  }
  return e instanceof RegExp ? (e.global || ys(e), (t) => t.match(e) || []) : (t) => t.match(gs) || [];
}
function Je({ isCaseSensitive: e = !1, ignoreDiacritics: t = !1, tokenize: s } = {}) {
  const r = ks(s);
  return { tokenize(i) {
    return e || (i = i.toLowerCase()), t && (i = me(i)), r(i);
  } };
}
var xs = class {
  static condition(e, t) {
    return t.useTokenSearch;
  }
  constructor(e, t) {
    this.options = t, this.analyzer = Je({
      isCaseSensitive: t.isCaseSensitive,
      ignoreDiacritics: t.ignoreDiacritics,
      tokenize: t.tokenize
    });
    const s = this.analyzer.tokenize(e), { df: r, fieldCount: i } = t._invertedIndex;
    this.termSearchers = [], this.idfWeights = [];
    for (const o of s) {
      this.termSearchers.push(new st(o, {
        location: t.location,
        threshold: t.threshold,
        distance: t.distance,
        includeMatches: t.includeMatches,
        findAllMatches: t.findAllMatches,
        minMatchCharLength: t.minMatchCharLength,
        isCaseSensitive: t.isCaseSensitive,
        ignoreDiacritics: t.ignoreDiacritics,
        ignoreLocation: !0
      }));
      const l = r.get(o) || 0, a = Math.log(1 + (i - l + 0.5) / (l + 0.5));
      this.idfWeights.push(a);
    }
    this.combineAll = t.tokenMatch === "all", this.numTerms = this.termSearchers.length, this.useMask = this.numTerms <= 31;
  }
  searchIn(e) {
    if (!this.termSearchers.length) return {
      isMatch: !1,
      score: 1
    };
    const t = [];
    let s = 0, r = 0, i = 0, o = 0;
    const l = this.combineAll && !this.useMask ? /* @__PURE__ */ new Set() : null;
    for (let h = 0; h < this.termSearchers.length; h++) {
      const d = this.termSearchers[h].searchIn(e), p = this.idfWeights[h];
      r += p, d.isMatch && (i++, s += p * (1 - d.score), d.indices && t.push(...d.indices), this.combineAll && (this.useMask ? o |= 1 << h : l.add(h)));
    }
    if (i === 0) return {
      isMatch: !1,
      score: 1
    };
    const a = r > 0 ? 1 - s / r : 0, c = {
      isMatch: !0,
      score: Math.max(1e-3, a)
    };
    return this.options.includeMatches && t.length && (c.indices = nt(t)), this.combineAll && (this.useMask ? c.matchedMask = o : c.matchedTerms = l, c.termCount = this.numTerms), c;
  }
};
function Ze(e, t, s, r) {
  const i = r.tokenize(t);
  if (!i.length) return;
  e.fieldCount++, e.docFieldCount.set(s, (e.docFieldCount.get(s) || 0) + 1);
  const o = new Set(i);
  let l = e.docTermFieldHits.get(s);
  l || (l = /* @__PURE__ */ new Map(), e.docTermFieldHits.set(s, l));
  for (const a of o)
    l.set(a, (l.get(a) || 0) + 1), e.df.set(a, (e.df.get(a) || 0) + 1);
}
function Kt(e, t, s, r) {
  const { i, v: o, $: l } = t;
  if (o !== void 0) {
    Ze(e, o, i, r);
    return;
  }
  if (l)
    for (let a = 0; a < s; a++) {
      const c = l[a];
      if (c)
        if (Array.isArray(c)) for (const h of c) Ze(e, h.v, i, r);
        else Ze(e, c.v, i, r);
    }
}
function Ms(e, t, s) {
  const r = {
    fieldCount: 0,
    df: /* @__PURE__ */ new Map(),
    docFieldCount: /* @__PURE__ */ new Map(),
    docTermFieldHits: /* @__PURE__ */ new Map()
  };
  for (const i of e) Kt(r, i, t, s);
  return r;
}
function Cs(e, t, s, r) {
  Kt(e, t, s, r);
}
function bs(e, t) {
  const s = e.docFieldCount.get(t);
  if (s === void 0) return;
  e.fieldCount -= s, e.docFieldCount.delete(t);
  const r = e.docTermFieldHits.get(t);
  if (r) {
    for (const [i, o] of r) {
      const l = (e.df.get(i) || 0) - o;
      l <= 0 ? e.df.delete(i) : e.df.set(i, l);
    }
    e.docTermFieldHits.delete(t);
  }
}
function Ft(e, t) {
  if (t.length === 0) return;
  const s = Array.from(new Set(t)).sort((a, c) => a - c);
  for (const a of s) bs(e, a);
  const r = (a) => {
    let c = 0, h = s.length;
    for (; c < h; ) {
      const d = c + h >>> 1;
      s[d] < a ? c = d + 1 : h = d;
    }
    return a - c;
  }, i = s[0], o = /* @__PURE__ */ new Map();
  for (const [a, c] of e.docFieldCount) o.set(a > i ? r(a) : a, c);
  e.docFieldCount = o;
  const l = /* @__PURE__ */ new Map();
  for (const [a, c] of e.docTermFieldHits) l.set(a > i ? r(a) : a, c);
  e.docTermFieldHits = l;
}
var ee = class {
  constructor(e, t, s) {
    this.options = {
      ...k,
      ...t
    }, this.options.useExtendedSearch, this.options.useTokenSearch, this._keyStore = new Pn(this.options.keys), this._docs = e, this._myIndex = null, this._invertedIndex = null, this.setCollection(e, s), this._lastQuery = null, this._lastSearcher = null;
  }
  _getSearcher(e) {
    if (this._lastQuery === e) return this._lastSearcher;
    const t = ve(e, this._invertedIndex ? {
      ...this.options,
      _invertedIndex: this._invertedIndex
    } : this.options);
    return this._lastQuery = e, this._lastSearcher = t, t;
  }
  setCollection(e, t) {
    if (this._docs = e, t && !(t instanceof tt)) throw new Error(Hn);
    if (this._myIndex = t || zt(this.options.keys, this._docs, {
      getFn: this.options.getFn,
      fieldNormWeight: this.options.fieldNormWeight
    }), this.options.useTokenSearch) {
      const s = Je({
        isCaseSensitive: this.options.isCaseSensitive,
        ignoreDiacritics: this.options.ignoreDiacritics,
        tokenize: this.options.tokenize
      });
      this._invertedIndex = Ms(this._myIndex.records, this._myIndex.keys.length, s);
    }
    this._invalidateSearcherCache();
  }
  add(e) {
    if (!O(e)) return;
    this._docs.push(e);
    const t = this._myIndex.add(e, this._docs.length - 1);
    if (this._invertedIndex && t) {
      const s = Je({
        isCaseSensitive: this.options.isCaseSensitive,
        ignoreDiacritics: this.options.ignoreDiacritics,
        tokenize: this.options.tokenize
      });
      Cs(this._invertedIndex, t, this._myIndex.keys.length, s);
    }
    this._invalidateSearcherCache();
  }
  remove(e = () => !1) {
    const t = [], s = [];
    for (let r = 0, i = this._docs.length; r < i; r += 1) e(this._docs[r], r) && (t.push(this._docs[r]), s.push(r));
    if (s.length) {
      this._invertedIndex && Ft(this._invertedIndex, s);
      const r = new Set(s);
      this._docs = this._docs.filter((i, o) => !r.has(o)), this._myIndex.removeAll(s), this._invalidateSearcherCache();
    }
    return t;
  }
  removeAt(e) {
    if (!Number.isInteger(e) || e < 0 || e >= this._docs.length) throw new Error(Pe);
    this._invertedIndex && Ft(this._invertedIndex, [e]);
    const t = this._docs.splice(e, 1)[0];
    return this._myIndex.removeAt(e), this._invalidateSearcherCache(), t;
  }
  _invalidateSearcherCache() {
    this._lastQuery = null, this._lastSearcher = null;
  }
  getIndex() {
    return this._myIndex;
  }
  _normalizedKeys() {
    return this._myIndex.keys.map((e) => this._keyStore.get(e.id) || e);
  }
  search(e, t) {
    const { limit: s = -1 } = t || {}, { includeMatches: r, includeScore: i, shouldSort: o, sortFn: l, ignoreFieldNorm: a } = this.options;
    if (_(e) && !e.trim()) {
      let f = this._docs.map((m, g) => ({
        item: m,
        refIndex: g
      }));
      return Le(s) && s > -1 && (f = f.slice(0, s)), f;
    }
    const c = o && Le(s) && s > 0 && _(e), h = l, d = (f, m) => h(f, m) || f.idx - m.idx;
    let p;
    if (c) {
      const f = new us(s, d);
      _(this._docs[0]) ? this._searchStringList(e, {
        heap: f,
        ignoreFieldNorm: a
      }) : this._searchObjectList(e, {
        heap: f,
        ignoreFieldNorm: a
      }), p = f.extractSorted();
    } else
      p = _(e) ? _(this._docs[0]) ? this._searchStringList(e) : this._searchObjectList(e) : this._searchLogical(e), fs(p, { ignoreFieldNorm: a }), o && p.sort(_(e) ? d : h), Le(s) && s > -1 && (p = p.slice(0, s));
    return ms(p, this._docs, {
      includeMatches: r,
      includeScore: i
    });
  }
  _searchStringList(e, { heap: t, ignoreFieldNorm: s } = {}) {
    const r = this._getSearcher(e), i = this.options.useTokenSearch && this.options.tokenMatch === "all", { records: o } = this._myIndex, l = t ? null : [];
    return o.forEach(({ v: a, i: c, n: h }) => {
      if (!O(a)) return;
      const d = r.searchIn(a);
      if (d.isMatch) {
        const p = {
          score: d.score,
          value: a,
          norm: h,
          indices: d.indices
        };
        i && (p.matchedMask = d.matchedMask, p.matchedTerms = d.matchedTerms, p.termCount = d.termCount);
        const f = [p];
        if (!i || this._coversAllTokens(f)) {
          const m = {
            item: a,
            idx: c,
            matches: f
          };
          t ? (m.score = Ge(m.matches, { ignoreFieldNorm: s }), t.insert(m)) : l.push(m);
        }
      }
    }), l;
  }
  _searchLogical(e) {
    const t = Ut(e, this.options), s = this._normalizedKeys(), r = (a, c, h) => {
      if (!("children" in a)) {
        const { keyId: m, searcher: g } = a;
        let M;
        return m === null ? (M = [], s.forEach((A, Q) => {
          M.push(...this._findMatches({
            key: A,
            value: c[Q],
            searcher: g
          }));
        })) : M = this._findMatches({
          key: this._keyStore.get(m),
          value: this._myIndex.getValueForItemAtKeyId(c, m),
          searcher: g
        }), M && M.length ? [{
          idx: h,
          item: c,
          matches: M
        }] : [];
      }
      const { children: d, operator: p } = a, f = [];
      for (let m = 0, g = d.length; m < g; m += 1) {
        const M = d[m], A = r(M, c, h);
        if (A.length) f.push(...A);
        else if (p === Se.AND) return [];
      }
      return f;
    }, i = this._myIndex.records, o = /* @__PURE__ */ new Map(), l = [];
    return i.forEach(({ $: a, i: c }) => {
      if (O(a)) {
        const h = r(t, a, c);
        h.length && (o.has(c) || (o.set(c, {
          idx: c,
          item: a,
          matches: []
        }), l.push(o.get(c))), h.forEach(({ matches: d }) => {
          o.get(c).matches.push(...d);
        }));
      }
    }), l;
  }
  _searchObjectList(e, { heap: t, ignoreFieldNorm: s } = {}) {
    const r = this._getSearcher(e), i = this.options.useTokenSearch && this.options.tokenMatch === "all", { records: o } = this._myIndex, l = this._normalizedKeys(), a = t ? null : [];
    return o.forEach(({ $: c, i: h }) => {
      if (!O(c)) return;
      const d = [];
      let p = !1, f = !1;
      if (l.forEach((m, g) => {
        const M = this._findMatches({
          key: m,
          value: c[g],
          searcher: r
        });
        M.length ? (d.push(...M), M[0].hasInverse && (f = !0)) : p = !0;
      }), !(f && p) && d.length && (!i || this._coversAllTokens(d))) {
        const m = {
          idx: h,
          item: c,
          matches: d
        };
        t ? (m.score = Ge(m.matches, { ignoreFieldNorm: s }), t.insert(m)) : a.push(m);
      }
    }), a;
  }
  _findMatches({ key: e, value: t, searcher: s }) {
    if (!O(t)) return [];
    const r = [];
    if (q(t)) t.forEach(({ v: i, i: o, n: l }) => {
      if (!O(i)) return;
      const a = s.searchIn(i);
      if (a.isMatch) {
        const c = {
          score: a.score,
          key: e,
          value: i,
          idx: o,
          norm: l,
          indices: a.indices,
          hasInverse: a.hasInverse
        };
        a.termCount !== void 0 && (c.matchedMask = a.matchedMask, c.matchedTerms = a.matchedTerms, c.termCount = a.termCount), r.push(c);
      }
    });
    else {
      const { v: i, n: o } = t, l = s.searchIn(i);
      if (l.isMatch) {
        const a = {
          score: l.score,
          key: e,
          value: i,
          norm: o,
          indices: l.indices,
          hasInverse: l.hasInverse
        };
        l.termCount !== void 0 && (a.matchedMask = l.matchedMask, a.matchedTerms = l.matchedTerms, a.termCount = l.termCount), r.push(a);
      }
    }
    return r;
  }
  _coversAllTokens(e) {
    const t = e.length ? e[0].termCount : void 0;
    if (t === void 0) return !0;
    if (t <= 31) {
      let r = 0;
      for (let i = 0; i < e.length; i++) r |= e[i].matchedMask || 0;
      return r === 2 ** t - 1;
    }
    const s = /* @__PURE__ */ new Set();
    for (let r = 0; r < e.length; r++) {
      const i = e[r].matchedTerms;
      if (i) for (const o of i) s.add(o);
    }
    return s.size === t;
  }
};
ee.version = "7.5.0";
ee.createIndex = zt;
ee.parseIndex = Xn;
ee.config = k;
ee.match = function(e, t, s) {
  if (s && s.useTokenSearch) throw new Error(Vn);
  return ve(e, {
    ...k,
    ...s
  }).searchIn(t);
};
ee.parseQuery = Ut;
rt(cs);
rt(xs);
ee.use = function(...e) {
  e.forEach((t) => rt(t));
};
var ws = ee;
const It = {
  en: "I'm not sure about that one. I can connect you with a team member, or you can rephrase your question.",
  de: "Das weiß ich leider nicht genau. Ich kann Sie gerne mit einem Teammitglied verbinden, oder Sie formulieren die Frage anders."
}, Ls = /^(hi|hello|hey|good (morning|afternoon|evening)|hallo|guten (morgen|tag|abend)|servus|moin)\b/i, As = /\b(complain|complaint|angry|unhappy|disappointed|refund|broken|not working|beschwerde|kaputt|enttäuscht|defekt)\b/i, $s = /^(thanks|thank you|danke|dankeschön)\b/i;
function pe(e) {
  return e.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^\w\s]/g, " ").replace(/\s+/g, " ").trim();
}
function vs(e, t) {
  let s = e;
  for (const [r, i] of Object.entries(t))
    for (const o of i)
      s.includes(o) && (s += ` ${r}`);
  return s;
}
const Ss = /* @__PURE__ */ new Set([
  "the",
  "a",
  "an",
  "is",
  "are",
  "do",
  "does",
  "did",
  "you",
  "your",
  "i",
  "we",
  "to",
  "of",
  "for",
  "on",
  "in",
  "at",
  "it",
  "this",
  "that",
  "can",
  "could",
  "have",
  "has",
  "and",
  "or",
  "please",
  "me",
  "my",
  "what",
  "how",
  "der",
  "die",
  "das",
  "ein",
  "eine",
  "ist",
  "sind",
  "sie",
  "ihr",
  "ihre",
  "zu",
  "von",
  "für",
  "auf",
  "in",
  "es",
  "und",
  "oder",
  "bitte",
  "mir",
  "mein",
  "was",
  "wie",
  "können",
  "haben",
  "kann",
  "machen",
  "machst"
]);
function Rt(e) {
  return pe(e).split(" ").filter((t) => t.length > 1 && !Ss.has(t));
}
class Es {
  // item id -> normalised tf-idf vector
  constructor(t) {
    this.idf = /* @__PURE__ */ new Map(), this.vectors = /* @__PURE__ */ new Map(), this.rebuild(t);
  }
  rebuild(t) {
    this.idf.clear(), this.vectors.clear();
    const s = /* @__PURE__ */ new Map(), r = t.map((o) => ({
      item: o,
      tokens: Rt([o.question, ...o.keywords ?? [], o.category ?? ""].join(" "))
    }));
    for (const { tokens: o } of r)
      for (const l of new Set(o))
        s.set(l, (s.get(l) ?? 0) + 1);
    const i = t.length;
    for (const [o, l] of s)
      this.idf.set(o, Math.log((i + 1) / (l + 1)) + 1);
    for (const { item: o, tokens: l } of r)
      this.vectors.set(o.id, this.vectorFor(l));
  }
  vectorFor(t) {
    const s = /* @__PURE__ */ new Map();
    for (const o of t) s.set(o, (s.get(o) ?? 0) + 1);
    const r = /* @__PURE__ */ new Map();
    for (const [o, l] of s) {
      const a = this.idf.get(o) ?? Math.log((this.vectors.size || 1) + 1) + 1;
      r.set(o, l * a);
    }
    const i = Math.sqrt([...r.values()].reduce((o, l) => o + l * l, 0)) || 1;
    for (const [o, l] of r) r.set(o, l / i);
    return r;
  }
  /** Cosine similarity of the query against every item, as a Map of item id -> 0..1 score. */
  scoreAll(t, s) {
    const r = this.vectorFor(Rt(t)), i = /* @__PURE__ */ new Map();
    for (const o of s) {
      const l = this.vectors.get(o.id);
      if (!l) continue;
      let a = 0;
      for (const [c, h] of r) {
        const d = l.get(c);
        d && (a += h * d);
      }
      i.set(o.id, Math.max(0, Math.min(1, a)));
    }
    return i;
  }
}
class Fs {
  constructor(t, s = [], r = {}) {
    this.items = t.filter((i) => i.status === "approved"), this.rules = s.filter((i) => i.enabled), this.opts = {
      confidenceThreshold: r.confidenceThreshold ?? 0.45,
      fallbackText: r.fallbackText ?? It,
      greetingText: r.greetingText,
      synonyms: r.synonyms ?? {},
      prohibitedTopics: r.prohibitedTopics ?? [],
      prohibitedReply: r.prohibitedReply ?? It
    }, this.fuse = new ws(this.items, {
      keys: [
        { name: "question", weight: 0.6 },
        { name: "keywords", weight: 0.3 },
        { name: "category", weight: 0.1 }
      ],
      includeScore: !0,
      threshold: 0.42,
      // lower = stricter match
      ignoreLocation: !0
    }), this.semantic = new Es(this.items);
  }
  updateKnowledge(t) {
    this.items = t.filter((s) => s.status === "approved"), this.fuse.setCollection(this.items), this.semantic.rebuild(this.items);
  }
  /** A rule with an "event" trigger, fired directly by the host app (order
   * completed, booking confirmed, etc.) rather than by something the user
   * typed — see Widget.tsx / embed.ts `fireEvent`. Returns null if no rule
   * matches that event name. */
  handleEvent(t) {
    const s = this.rules.find((r) => r.trigger.kind === "event" && r.trigger.eventName === t);
    return s ? { text: s.responseText ?? "", animation: s.animation, confidence: 1, sourceIds: [] } : null;
  }
  /**
   * Ranks every approved item by the better of its Fuse fuzzy-match score
   * and its lexical-semantic (TF-IDF cosine) score, so a paraphrase that
   * fuzzy-matching alone scores too low on can still surface through shared
   * distinctive words. Returns the single best item and its confidence.
   */
  bestMatch(t) {
    const s = this.fuse.search(t), r = new Map(s.map((a) => [a.item.id, Math.max(0, 1 - (a.score ?? 1))])), i = this.semantic.scoreAll(t, this.items);
    let o = null, l = 0;
    for (const a of this.items) {
      const c = Math.max(r.get(a.id) ?? 0, i.get(a.id) ?? 0);
      c > l && (l = c, o = a);
    }
    return { item: o, confidence: l };
  }
  respond(t, s = "en", r = {}) {
    var d;
    const i = pe(t), o = vs(i, this.opts.synonyms);
    if ($s.test(t.trim()))
      return {
        text: s === "de" ? "Gern geschehen! Kann ich noch etwas für Sie tun?" : "You're welcome! Anything else I can help with?",
        animation: "happy",
        confidence: 1
      };
    if (Ls.test(t.trim())) {
      const p = s === "de" ? "Hallo! Wie kann ich Ihnen helfen?" : "Hi there! How can I help you today?";
      return {
        text: ((d = this.opts.greetingText) == null ? void 0 : d[s]) ?? p,
        animation: be("greeting"),
        confidence: 1
      };
    }
    if (this.opts.prohibitedTopics.some((p) => i.includes(pe(p))))
      return {
        text: this.opts.prohibitedReply[s] ?? this.opts.prohibitedReply.en,
        animation: "apologising",
        confidence: 1,
        escalate: !0
      };
    for (const p of this.rules)
      if (p.trigger.kind === "keyword" && p.trigger.terms.some((f) => o.includes(pe(f))))
        return {
          text: p.responseText ?? "",
          animation: p.animation,
          confidence: 0.9,
          sourceIds: []
        };
    const l = As.test(t), { item: a, confidence: c } = this.bestMatch(o);
    if (a && c >= this.opts.confidenceThreshold)
      return {
        text: a.answer,
        animation: l ? "empathy" : be("answer"),
        confidence: c,
        sourceIds: [a.id]
      };
    const h = i.split(" ").filter(Boolean).length;
    if (r.lastQuestion && h > 0 && h <= 6) {
      const p = this.bestMatch(pe(`${r.lastQuestion} ${t}`));
      if (p.item && p.confidence >= this.opts.confidenceThreshold && p.confidence > c)
        return {
          text: p.item.answer,
          animation: l ? "empathy" : be("answer"),
          confidence: p.confidence,
          sourceIds: [p.item.id]
        };
    }
    return {
      text: this.opts.fallbackText[s] ?? this.opts.fallbackText.en,
      animation: l ? "apologising" : be("uncertain"),
      confidence: c,
      escalate: !0
    };
  }
}
class Is {
  constructor(t, s) {
    this.local = t, this.config = s;
  }
  async respond(t, s, r = {}) {
    var l;
    const i = this.config.intelligenceMode ?? "local", o = (l = this.config.aiProvider) == null ? void 0 : l.endpoint;
    if (i === "local" || !o)
      return this.local.respond(t, s, r);
    try {
      const a = await fetch(o, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ message: t, locale: s, context: r, provider: this.config.aiProvider, tenantId: this.config.tenantId }),
        signal: AbortSignal.timeout(8e3)
      });
      if (!a.ok) throw new Error(`Provider endpoint returned ${a.status}`);
      const c = await a.json();
      if (typeof (c == null ? void 0 : c.text) != "string" || typeof (c == null ? void 0 : c.animation) != "string")
        throw new Error("Provider endpoint response did not match the AssistantReply shape");
      return c;
    } catch (a) {
      return typeof console < "u" && console.warn(`[NEXA] ${i} provider failed, falling back to local engine:`, a), this.local.respond(t, s, r);
    }
  }
}
const Ye = {
  greetings: { en: "Hi there! How can I help you today?", de: "Hallo! Wie kann ich Ihnen helfen?" },
  fallback: {
    en: "I'm not sure about that one. I can connect you with a team member, or you can rephrase your question.",
    de: "Das weiß ich leider nicht genau. Ich kann Sie gerne mit einem Teammitglied verbinden."
  },
  prohibitedTopics: [],
  prohibitedReply: {
    en: "I'm not able to help with that topic here. I can put you in touch with a team member instead.",
    de: "Dazu kann ich hier leider nichts sagen. Gerne verbinde ich Sie mit einem Teammitglied."
  }
};
class Rs {
  constructor(t) {
    this.prefix = `nexa:${t}:`;
  }
  get(t, s) {
    if (typeof localStorage > "u") return s;
    const r = localStorage.getItem(this.prefix + t);
    return r ? JSON.parse(r) : s;
  }
  set(t, s) {
    typeof localStorage > "u" || localStorage.setItem(this.prefix + t, JSON.stringify(s));
  }
}
class Ns {
  constructor(t) {
    this.sessionId = Qs(), this.tenantId = t.tenantId, t.supabaseUrl && t.supabaseAnonKey && (this.url = t.supabaseUrl.replace(/\/+$/, ""), this.key = t.supabaseAnonKey), this.local = new Rs(t.tenantId);
  }
  post(t, s) {
    return fetch(`${this.url}${t}`, {
      method: "POST",
      headers: { "content-type": "application/json", apikey: this.key },
      body: JSON.stringify(s)
    });
  }
  async load() {
    if (!this.url)
      return {
        knowledge: this.local.get("knowledge", []),
        rules: this.local.get("rules", []),
        actions: this.local.get("actions", []),
        responseConfig: this.local.get("responseConfig", Ye)
      };
    const t = await this.post("/rest/v1/rpc/nexa_widget_bootstrap", { p_tenant: this.tenantId });
    if (!t.ok) throw new Error(`NEXA could not load its content (${t.status})`);
    const s = await t.json();
    if (!s) throw new Error(`NEXA assistant "${this.tenantId}" does not exist or is switched off`);
    const r = this.tenantId;
    return {
      knowledge: s.knowledge.map((i) => ({
        ...i,
        category: i.category ?? void 0,
        tenantId: r,
        sourceType: "manual",
        status: "approved",
        version: 1,
        createdAt: "",
        updatedAt: ""
      })),
      rules: s.rules.map((i) => ({
        ...i,
        responseText: i.responseText ?? void 0,
        actionId: i.actionId ?? void 0,
        tenantId: r,
        name: "",
        enabled: !0
      })),
      actions: s.actions.map((i) => ({ ...i, tenantId: r })),
      responseConfig: { ...Ye, ...s.responseConfig }
    };
  }
  async logTurn(t, s, r = {}) {
    if (!this.url) {
      const o = `conversation:${this.sessionId}`;
      this.local.set(o, [...this.local.get(o, []), { role: t, text: s, meta: r, createdAt: (/* @__PURE__ */ new Date()).toISOString() }]);
      return;
    }
    const i = await this.post("/rest/v1/rpc/nexa_log_message", {
      p_tenant: this.tenantId,
      p_session: this.sessionId,
      p_role: t,
      p_text: s.slice(0, 4e3),
      p_confidence: r.confidence ?? null,
      p_escalate: r.escalate ?? null
    });
    if (!i.ok) throw new Error(`NEXA could not log a message (${i.status})`);
  }
  /** Remote mode only: the webhook's address is never sent to the browser. */
  async runWebhook(t, s) {
    const r = await this.post("/functions/v1/nexa-action", {
      tenantId: this.tenantId,
      actionId: t.id,
      payload: s,
      confirmed: !0
      // Widget.tsx only gets here after the visitor pressed "Yes" when that is required
    });
    return r.ok ? { ok: !0, message: "Done." } : { ok: !1, message: (await r.json().catch(() => ({}))).error ?? "The action could not be completed" };
  }
  get isRemote() {
    return !!this.url;
  }
}
function Qs() {
  const e = crypto.getRandomValues(new Uint8Array(16));
  e[6] = e[6] & 15 | 64, e[8] = e[8] & 63 | 128;
  const t = Array.from(e, (s) => s.toString(16).padStart(2, "0")).join("");
  return `${t.slice(0, 8)}-${t.slice(8, 12)}-${t.slice(12, 16)}-${t.slice(16, 20)}-${t.slice(20)}`;
}
function Nt(e) {
  if (typeof e != "string" || !e.trim()) return null;
  try {
    const t = typeof window < "u" ? window.location.href : void 0;
    return ["http:", "https:", "mailto:", "tel:"].includes(new URL(e, t).protocol) ? e : null;
  } catch {
    return null;
  }
}
async function _s(e, t = {}, s) {
  switch (e.kind) {
    case "navigate": {
      const r = Nt(e.config.url);
      return r ? (typeof window < "u" && window.location.assign(r), { ok: !0, message: `Navigating to ${r}` }) : { ok: !1, message: "Action has no usable web address." };
    }
    case "link": {
      const r = Nt(e.config.url);
      return r ? (typeof window < "u" && window.open(r, "_blank", "noopener,noreferrer"), { ok: !0, message: `Opened ${r} in a new tab` }) : { ok: !1, message: "Action has no usable web address." };
    }
    case "webhook": {
      if (s)
        try {
          return await s(e, t);
        } catch {
          return { ok: !1, message: "Could not reach the server." };
        }
      const r = e.config.url;
      if (!r) return { ok: !1, message: "Action has no configured webhook URL." };
      try {
        const i = await fetch(r, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ actionId: e.id, tenantId: e.tenantId, payload: t })
        });
        return i.ok ? { ok: !0, message: "Done.", data: await i.json().catch(() => ({})) } : { ok: !1, message: `Webhook returned ${i.status}` };
      } catch (i) {
        return { ok: !1, message: `Could not reach the webhook: ${i.message}` };
      }
    }
    case "form":
    case "custom":
      return {
        ok: !1,
        message: `Action kind "${e.kind}" needs a per-client adapter that is not implemented yet.`
      };
    default:
      return { ok: !1, message: "Unknown action kind." };
  }
}
const Qt = {
  en: {
    inputPlaceholder: "Type a message...",
    send: "Send",
    online: "Online",
    newConversation: "New conversation",
    talkToHuman: "Talk to a person",
    close: "Close",
    mute: "Mute voice",
    unmute: "Unmute voice",
    startListening: "Start voice input",
    stopListening: "Stop voice input",
    privacyNotice: "Messages are saved to improve answers. Please don't share sensitive personal information."
  },
  de: {
    inputPlaceholder: "Nachricht eingeben...",
    send: "Senden",
    online: "Online",
    newConversation: "Neue Unterhaltung",
    talkToHuman: "Mit einem Mitarbeiter sprechen",
    close: "Schließen",
    mute: "Stumm schalten",
    unmute: "Ton einschalten",
    startListening: "Spracheingabe starten",
    stopListening: "Spracheingabe beenden",
    privacyNotice: "Nachrichten werden gespeichert, um Antworten zu verbessern. Bitte keine sensiblen persönlichen Daten angeben."
  }
};
function Y(e, t) {
  var s;
  return ((s = Qt[e]) == null ? void 0 : s[t]) ?? Qt.en[t] ?? t;
}
function _t() {
  return typeof window > "u" ? null : window.SpeechRecognition ?? window.webkitSpeechRecognition ?? null;
}
function Gt(e) {
  return e === "de" ? "de-DE" : "en-US";
}
function Ts(e, t) {
  const [s, r] = N(!1), [i] = N(() => _t() !== null), o = j(null);
  function l() {
    if (!i || s) return;
    const c = _t();
    if (!c) return;
    const h = new c();
    h.lang = Gt(e), h.continuous = !1, h.interimResults = !1, h.onresult = (d) => {
      var f, m, g;
      const p = (g = (m = (f = d.results) == null ? void 0 : f[0]) == null ? void 0 : m[0]) == null ? void 0 : g.transcript;
      p && t(p);
    }, h.onerror = () => r(!1), h.onend = () => r(!1), o.current = h, r(!0), h.start();
  }
  function a() {
    var c;
    (c = o.current) == null || c.stop(), r(!1);
  }
  return P(() => () => {
    var c;
    return (c = o.current) == null ? void 0 : c.stop();
  }, []), { supported: i, listening: s, start: l, stop: a };
}
function Ds() {
  const e = window.speechSynthesis.getVoices();
  return e.length > 0 ? Promise.resolve(e) : new Promise((t) => {
    let s = !1;
    const r = (i) => {
      s || (s = !0, window.speechSynthesis.onvoiceschanged = null, t(i));
    };
    window.speechSynthesis.onvoiceschanged = () => r(window.speechSynthesis.getVoices()), setTimeout(() => r(window.speechSynthesis.getVoices()), 1e3);
  });
}
function Hs(e, t, s) {
  const r = t.split("-")[0], i = e.filter((c) => c.lang === t), o = e.filter((c) => c.lang.split("-")[0] === r);
  let l = i.length > 0 ? i : o;
  if (s || (l = l.filter((c) => c.localService)), l.length === 0) return null;
  const a = (c) => {
    const h = c.name.toLowerCase();
    return /natural|neural|enhanced|premium/.test(h) ? 2 : c.localService ? 0 : 1;
  };
  return l.reduce((c, h) => a(h) > a(c) ? h : c, l[0]);
}
function Ws(e = !1) {
  const [t] = N(() => typeof window < "u" && "speechSynthesis" in window), [s, r] = N(!0), i = j([]);
  P(() => {
    t && Ds().then((l) => i.current = l);
  }, [t]);
  function o(l, a, c = {}) {
    if (!t || s || !l) return;
    window.speechSynthesis.cancel();
    const h = Gt(a), d = new SpeechSynthesisUtterance(l);
    d.lang = h;
    const p = Hs(i.current, h, e);
    p && (d.voice = p), d.onstart = () => {
      var f;
      return (f = c.start) == null ? void 0 : f.call(c);
    }, d.onend = d.onerror = () => {
      var f;
      return (f = c.end) == null ? void 0 : f.call(c);
    }, window.speechSynthesis.speak(d);
  }
  return P(() => {
    s && t && window.speechSynthesis.cancel();
  }, [s, t]), { supported: t, muted: s, setMuted: r, speak: o };
}
const Re = { width: 18, height: 18, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" };
function Zs() {
  return /* @__PURE__ */ u("svg", { ...Re, "aria-hidden": "true", children: [
    /* @__PURE__ */ n("polygon", { points: "4 9 9 9 13 5 13 19 9 15 4 15 4 9" }),
    /* @__PURE__ */ n("path", { d: "M17 9a4 4 0 0 1 0 6" }),
    /* @__PURE__ */ n("path", { d: "M19.5 7a7.5 7.5 0 0 1 0 10" })
  ] });
}
function Bs() {
  return /* @__PURE__ */ u("svg", { ...Re, "aria-hidden": "true", children: [
    /* @__PURE__ */ n("polygon", { points: "4 9 9 9 13 5 13 19 9 15 4 15 4 9" }),
    /* @__PURE__ */ n("line", { x1: "17", y1: "9", x2: "23", y2: "15" }),
    /* @__PURE__ */ n("line", { x1: "23", y1: "9", x2: "17", y2: "15" })
  ] });
}
function Os() {
  return /* @__PURE__ */ u("svg", { ...Re, "aria-hidden": "true", children: [
    /* @__PURE__ */ n("rect", { x: "9", y: "2", width: "6", height: "12", rx: "3" }),
    /* @__PURE__ */ n("path", { d: "M5 11a7 7 0 0 0 14 0" }),
    /* @__PURE__ */ n("line", { x1: "12", y1: "18", x2: "12", y2: "22" }),
    /* @__PURE__ */ n("line", { x1: "8", y1: "22", x2: "16", y2: "22" })
  ] });
}
function Vs() {
  return /* @__PURE__ */ n("svg", { ...Re, "aria-hidden": "true", stroke: "none", children: /* @__PURE__ */ n("circle", { cx: "12", cy: "12", r: "7", fill: "currentColor" }) });
}
function fe() {
  return Math.random().toString(36).slice(2, 10);
}
function Be(e, t) {
  return e[t] ?? e.en ?? Object.values(e)[0] ?? "";
}
function Ps() {
  const [e, t] = N(!1);
  return P(() => {
    var i, o;
    const s = (i = window.matchMedia) == null ? void 0 : i.call(window, "(prefers-reduced-motion: reduce)");
    if (!s) return;
    t(s.matches);
    const r = (l) => t(l.matches);
    return (o = s.addEventListener) == null || o.call(s, "change", r), () => {
      var l;
      return (l = s.removeEventListener) == null ? void 0 : l.call(s, "change", r);
    };
  }, []), e;
}
const Xe = /* @__PURE__ */ new Map();
function zs(e, t) {
  var s;
  (s = Xe.get(e)) == null || s(t);
}
function js({ config: e }) {
  var ht;
  const [t, s] = N({
    character: e.character,
    assistantName: e.assistantName,
    brandColor: e.brandColor,
    theme: e.theme,
    defaultLanguage: e.defaultLanguage,
    position: e.position,
    allowRemoteVoice: e.allowRemoteVoice
  }), r = ft[t.character] ?? ft.alex, [i, o] = N(!1), [l, a] = N(!1), c = j(null), h = j(null), d = j(null), p = j(e.defaultLanguage ?? "en"), [f, m] = N(p.current), [g, M] = N([]), [A, Q] = N(""), [D, Z] = N(!1), [z, te] = N("entering"), [H, K] = N(null), re = j(null), v = j(void 0), R = Ps(), F = e.reducedMotion === "always" || e.reducedMotion !== "never" && R, T = Ts(f, (x) => _e(x)), G = Ws(t.allowRemoteVoice ?? !1), B = dt(() => new Ns(e), [e.tenantId, e.supabaseUrl, e.supabaseAnonKey]), L = dt(() => new Qn({ reducedMotion: F }), [F]), [ie, Ne] = N(null), [it, Jt] = N([]), [Qe, Yt] = N(e.greeting);
  P(() => L.subscribe(te), [L]), P(() => {
    let x = !1;
    return (async () => {
      let V;
      try {
        V = await B.load();
      } catch ($) {
        console.error("[NEXA]", $), V = { knowledge: [], rules: [], actions: [], responseConfig: Ye };
      }
      const { knowledge: E, rules: oe, actions: Te, responseConfig: I } = V;
      if (x) return;
      s(($) => ({
        character: I.character ?? $.character,
        assistantName: I.assistantName ?? $.assistantName,
        brandColor: I.brandColor ?? $.brandColor,
        theme: I.theme ?? $.theme,
        defaultLanguage: I.defaultLanguage ?? $.defaultLanguage,
        position: I.position ?? $.position,
        allowRemoteVoice: I.allowRemoteVoice ?? $.allowRemoteVoice
      })), Yt(I.greetings), I.defaultLanguage && I.defaultLanguage !== p.current && m(($) => $ === p.current ? I.defaultLanguage : $);
      const he = new Fs(E, oe, {
        greetingText: I.greetings,
        fallbackText: I.fallback,
        prohibitedTopics: I.prohibitedTopics,
        prohibitedReply: I.prohibitedReply
      });
      Ne(new Is(he, e)), Jt(Te), Xe.set(e.tenantId, ($) => {
        const de = he.handleEvent($);
        de && (L.transition(de.animation, We(de.text)), M((en) => [...en, { id: fe(), role: "assistant", text: de.text, createdAt: (/* @__PURE__ */ new Date()).toISOString(), reply: de }]));
      });
    })(), () => {
      x = !0, Xe.delete(e.tenantId);
    };
  }, [B]), P(() => (L.transition("entering", 700), () => {
    c.current && clearTimeout(c.current);
  }), [L]);
  const ot = j(!1);
  P(() => {
    var V, E;
    const x = h.current && getComputedStyle(h.current).display === "none";
    i && x && ((V = d.current) == null || V.focus({ preventScroll: !0 })), !i && ot.current && (!document.activeElement || document.activeElement === document.body) && ((E = h.current) == null || E.focus({ preventScroll: !0 })), ot.current = i;
  }, [i]), P(() => {
    T.listening ? L.transition("listening") : L.getState() === "listening" && !D && L.transition("idle");
  }, [T.listening]), P(() => {
    const x = re.current;
    x && (g.length <= 1 && !D && !H ? x.scrollTop = 0 : x.scrollTop = x.scrollHeight);
  }, [g, D, H]);
  function at() {
    if (l) return;
    const x = () => {
      o(!1), a(!1), L.transition("idle");
    };
    if (F) return x();
    a(!0), L.transition("exiting"), c.current = setTimeout(x, 260);
  }
  function Xt() {
    if (o(!0), L.transition("greeting", 2400), g.length === 0) {
      const x = (Qe == null ? void 0 : Qe[f]) ?? (f === "de" ? `Hallo, ich bin ${t.assistantName ?? r.name}!` : `Hi, I'm ${t.assistantName ?? r.name}!`);
      M([{ id: fe(), role: "assistant", text: x, createdAt: (/* @__PURE__ */ new Date()).toISOString() }]);
    }
  }
  async function _e(x) {
    var I, he;
    if (!x.trim() || !ie) return;
    const V = { id: fe(), role: "user", text: x, createdAt: (/* @__PURE__ */ new Date()).toISOString() };
    M(($) => [...$, V]), Q(""), B.logTurn("user", x).catch(() => {
    }), L.transition("listening"), Z(!0), await new Promise(($) => setTimeout($, 260 + Math.random() * 260)), L.transition("thinking");
    const E = await ie.respond(x, f, { lastQuestion: v.current });
    v.current = (I = E.sourceIds) != null && I.length ? x : v.current, await new Promise(($) => setTimeout($, 180)), Z(!1);
    const oe = E.animation === "speaking" && ((he = E.cards) != null && he.length) ? "recommending" : E.animation;
    L.transition(oe, We(E.text));
    const Te = {
      id: fe(),
      role: "assistant",
      text: E.text,
      createdAt: (/* @__PURE__ */ new Date()).toISOString(),
      reply: E
    };
    M(($) => [...$, Te]), G.speak(E.text, f, {
      // The mouth moves for as long as the voice does. Emotional replies keep their own pose.
      start: () => oe === "speaking" && L.transition("speaking", 6e4),
      end: () => L.getState() === "speaking" && L.transition("idle")
    }), B.logTurn("assistant", E.text, { confidence: E.confidence, escalate: E.escalate }).catch(() => {
    });
  }
  async function qt(x) {
    if (x.requiresConfirmation) {
      K(x);
      return;
    }
    await lt(x);
  }
  async function lt(x) {
    K(null);
    const V = await _s(x, {}, B.isRemote ? (E, oe) => B.runWebhook(E, oe) : void 0);
    L.transition(V.ok ? "success" : "apologising", We(V.message)), M((E) => [
      ...E,
      { id: fe(), role: "assistant", text: V.message, createdAt: (/* @__PURE__ */ new Date()).toISOString() }
    ]);
  }
  const ct = ((ht = e.suggestedQuestions) == null ? void 0 : ht[f]) ?? [];
  return /* @__PURE__ */ u("div", { className: "nexa-root", "data-position": t.position, "data-theme": Us(t.theme), "data-open": i || void 0, style: { "--nexa-brand-color": t.brandColor }, children: [
    i && /* @__PURE__ */ u("div", { className: "nexa-panel", "data-closing": l || void 0, children: [
      /* @__PURE__ */ u("div", { className: "nexa-header", children: [
        /* @__PURE__ */ n(Ct, { character: r, state: z, size: 56, reducedMotion: F }),
        /* @__PURE__ */ u("div", { children: [
          /* @__PURE__ */ n("div", { className: "nexa-header__name", children: t.assistantName ?? r.name }),
          /* @__PURE__ */ n("div", { className: "nexa-header__status", children: Y(f, "online") })
        ] }),
        /* @__PURE__ */ u("div", { className: "nexa-header__actions", children: [
          G.supported && /* @__PURE__ */ n(
            "button",
            {
              className: "nexa-iconbtn",
              "aria-label": Y(f, G.muted ? "unmute" : "mute"),
              onClick: () => G.setMuted((x) => !x),
              children: G.muted ? /* @__PURE__ */ n(Bs, {}) : /* @__PURE__ */ n(Zs, {})
            }
          ),
          /* @__PURE__ */ n("button", { className: "nexa-iconbtn", ref: d, "aria-label": Y(f, "close"), onClick: at, children: "✕" })
        ] })
      ] }),
      /* @__PURE__ */ u("div", { className: "nexa-messages", ref: re, children: [
        g.map((x) => /* @__PURE__ */ n("div", { className: `nexa-bubble nexa-bubble--${x.role}`, children: x.text }, x.id)),
        D && /* @__PURE__ */ u("div", { className: "nexa-typing", children: [
          /* @__PURE__ */ n("span", {}),
          /* @__PURE__ */ n("span", {}),
          /* @__PURE__ */ n("span", {})
        ] }),
        H && /* @__PURE__ */ u("div", { className: "nexa-bubble nexa-bubble--assistant", children: [
          f === "de" ? `"${Be(H.name, f)}" ausführen?` : `Go ahead with "${Be(H.name, f)}"?`,
          /* @__PURE__ */ u("div", { className: "nexa-quickactions", style: { padding: "8px 0 0" }, children: [
            /* @__PURE__ */ n("button", { className: "nexa-chip", onClick: () => lt(H), children: f === "de" ? "Ja" : "Yes" }),
            /* @__PURE__ */ n("button", { className: "nexa-chip", onClick: () => K(null), children: f === "de" ? "Abbrechen" : "Cancel" })
          ] })
        ] }),
        ct.length > 0 && g.length <= 1 && /* @__PURE__ */ n("div", { className: "nexa-quickactions", children: ct.map((x) => /* @__PURE__ */ n("button", { className: "nexa-chip", onClick: () => _e(x), children: x }, x)) }),
        it.length > 0 && g.length <= 1 && /* @__PURE__ */ n("div", { className: "nexa-quickactions", children: it.map((x) => /* @__PURE__ */ n("button", { className: "nexa-chip", onClick: () => qt(x), children: Be(x.name, f) }, x.id)) })
      ] }),
      (e.showPrivacyNotice ?? !!e.supabaseUrl) && /* @__PURE__ */ n("div", { className: "nexa-privacynotice", children: Y(f, "privacyNotice") }),
      /* @__PURE__ */ u(
        "form",
        {
          className: "nexa-inputbar",
          onSubmit: (x) => {
            x.preventDefault(), _e(A);
          },
          children: [
            /* @__PURE__ */ n(
              "input",
              {
                className: "nexa-input",
                value: A,
                onChange: (x) => Q(x.target.value),
                placeholder: Y(f, "inputPlaceholder"),
                "aria-label": Y(f, "inputPlaceholder")
              }
            ),
            T.supported && /* @__PURE__ */ n(
              "button",
              {
                type: "button",
                className: "nexa-iconbtn",
                "aria-label": Y(f, T.listening ? "stopListening" : "startListening"),
                "aria-pressed": T.listening,
                onClick: () => T.listening ? T.stop() : T.start(),
                children: T.listening ? /* @__PURE__ */ n(Vs, {}) : /* @__PURE__ */ n(Os, {})
              }
            ),
            /* @__PURE__ */ n("button", { className: "nexa-sendbtn", type: "submit", disabled: !A.trim(), "aria-label": Y(f, "send"), children: "➤" })
          ]
        }
      )
    ] }),
    /* @__PURE__ */ n("button", { ref: h, className: "nexa-launcher", onClick: () => i ? at() : Xt(), "aria-label": t.assistantName ?? r.name, children: /* @__PURE__ */ n(Ct, { character: r, state: i ? "idle" : z, size: 62, reducedMotion: F }) })
  ] });
}
function Us(e) {
  var t;
  return e === "auto" ? (t = window.matchMedia) != null && t.call(window, "(prefers-color-scheme: dark)").matches ? "dark" : "light" : e;
}
const Js = zs;
function Ys({ config: e }) {
  return /* @__PURE__ */ n(js, { config: e });
}
export {
  Ys as NexaAssistant,
  Js as fireNexaEvent
};
