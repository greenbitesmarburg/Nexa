import React, { useEffect, useId, useRef } from "react";
import type { AnimationState, CharacterDefinition } from "./types";
import type { Artwork, Ctx, Pose } from "./rig/types";
import { ARTWORK } from "./rig/artwork";
import { resolvePose, solveArm } from "./rig/poses";
import { Effects, HeldProp, Joint, ProductCard } from "./rig/parts";
import { watchCharacter } from "./rig/runtime";

export interface CharacterSVGProps {
  character: CharacterDefinition;
  state: AnimationState;
  size?: number;
  reducedMotion?: boolean;
  /** "full" shows the whole figure, "bust" crops to head and shoulders. "auto" picks by size. */
  view?: "auto" | "full" | "bust";
}

/** Below this many pixels a full figure's face is too small to read. */
const BUST_BELOW = 80;
const FULL: [number, number, number] = [-156, -16, 312];

/**
 * Renders one of the 10 characters as inline SVG. Each state is a pose (see rig/poses.ts):
 * joints ease from one pose to the next, and character.css adds the looping motion on top.
 * No external asset files needed, so the widget stays a single script.
 */
export function CharacterSVG({ character, state, size = 72, reducedMotion = false, view = "auto" }: CharacterSVGProps) {
  const uid = useId().replace(/[^\w-]/g, "");
  const host = useRef<HTMLDivElement>(null);
  const art = ARTWORK[character.id] ?? ARTWORK.alex;
  const bust = view === "bust" || (view === "auto" && size < BUST_BELOW);
  const pose = bust ? fitBust(art, state) : resolvePose(art, state);

  useEffect(() => {
    if (!host.current || reducedMotion) return;
    return watchCharacter(host.current);
  }, [reducedMotion]);

  const c: Ctx = {
    p: character.palette,
    pose,
    state,
    id: (n) => `nx${uid}-${n}`,
    url: (n) => `url(#nx${uid}-${n})`,
  };
  const [vx, vy, vs] = bust ? art.bust : art.full ?? FULL;
  const cls = `nexa-char nexa-char--${character.style} nexa-char--${character.id} nexa-state--${state}${
    art.floats ? " nexa-char--floats" : ""
  }${
    bust ? " nexa-char--bust" : ""
  }${reducedMotion ? " nexa-reduced-motion" : ""}`;
  const vars = {
    width: size,
    height: size,
    "--nx-move": `${art.tempo.move}ms`,
    "--nx-ease": art.tempo.ease,
    "--nx-breathe": `${art.tempo.breathe}ms`,
  } as React.CSSProperties;
  const { m } = art;
  const cue = character.palette.cue ?? character.palette.primary;

  return (
    <div ref={host} className={cls} style={vars} aria-hidden="true">
      <svg viewBox={`${vx} ${vy} ${vs} ${vs}`} width={size} height={size} focusable="false">
        <defs>{art.defs?.(c)}</defs>
        {!bust && <ellipse className="nx-shadow" cx="0" cy={art.full && art.floats ? art.full[1] + art.full[2] - 12 : 288} rx={art.floats ? 30 : 46} ry={art.floats ? 4 : 6} fill="#141a2e" opacity="0.16" />}
        <g className="nx-stage">
          <Joint y={200} ty={pose.root.y} r={pose.root.r}>
            <g transform="translate(0 -200)">
              <g className="nx-bounce">
                <g className="nx-breathe">{art.back?.(c)}</g>
                {art.headBack && <Head art={art} pose={pose}>{art.headBack(c)}</Head>}
                {art.legs?.(c)}
                <g className="nx-breathe">
                  {art.torso?.(c)}
                  <Head art={art} pose={pose}>{art.head(c)}</Head>
                  <Joint r={0} ty={pose.shrug}>
                    <g transform="scale(-1 1)"><Arm art={art} c={c} side="L" /></g>
                    <Arm art={art} c={c} side="R" />
                  </Joint>
                  {art.front?.(c)}
                </g>
                {pose.prop === "card" && <ProductCard sx={m.sx} sy={m.sy} color={cue} />}
                <Effects cue={art.cue} key={state} fx={pose.fx} hw={m.hw} ear={m.ear} sx={m.sx} sy={m.sy} color={cue} maxX={bust ? vs * 0.33 : undefined} />
              </g>
            </g>
          </Joint>
        </g>
      </svg>
    </div>
  );
}

/** A full-size wave ends outside a head-and-shoulders crop, so raise the hand beside the face instead. */
function fitBust(art: Artwork, state: AnimationState): Pose {
  const pose = resolvePose(art, state);
  if (state !== "greeting") return pose;
  const limit = art.bust[2] * 0.33;
  return { ...pose, head: { ...pose.head, x: -4, r: -4 }, R: { ...pose.R, x: Math.min(pose.R.x, limit), y: Math.min(pose.R.y, art.m.sy - 32), h: -176 } };
}

/** Round avatar: the bust on the character's own backdrop. The head may rise out of the circle; the body may not. */
export function CharacterAvatar({ size = 48, ...rest }: Omit<CharacterSVGProps, "view">) {
  const [from, to] = (ARTWORK[rest.character.id] ?? ARTWORK.alex).backdrop;
  return (
    <span
      className="nexa-avatar"
      style={{ width: size, height: size, background: `linear-gradient(160deg, ${from}, ${to})`, "--nx-radius": `${size / 2}px` } as React.CSSProperties}
    >
      <CharacterSVG {...rest} size={size} view="bust" />
    </span>
  );
}

function Head({ art, pose, children }: { art: Artwork; pose: Pose; children: React.ReactNode }) {
  const { x, y, r } = pose.head;
  return (
    <Joint y={art.m.neck} tx={x} ty={y} r={r}>
      <g className="nx-head"><g transform={`translate(0 ${-art.m.neck})`}>{children}</g></g>
    </Joint>
  );
}

function Arm({ art, c, side }: { art: Artwork; c: Ctx; side: "L" | "R" }) {
  const { m } = art;
  const target = c.pose[side];
  const [a1, a2, a3] = solveArm(m, target);
  return (
    <Joint x={m.sx} y={m.sy} r={a1} className="nx-arm">
      <g className={`nx-upper nx-upper--${side}`}>
        {art.upperArm?.(c)}
        <Joint y={m.l1} r={a2} className="nx-arm">
          <g className={`nx-fore nx-fore--${side}`}>
            <Joint y={m.l2} r={a3} className="nx-arm">
              {side === "R" && <HeldProp prop={c.pose.prop} />}
              {art.hand(c, target.hand)}
            </Joint>
            {art.foreArm?.(c)}
          </g>
        </Joint>
      </g>
    </Joint>
  );
}
