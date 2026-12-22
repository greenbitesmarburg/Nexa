import React from "react";
import type { AnimationState, CharacterDefinition } from "./types";

interface Props {
  character: CharacterDefinition;
  state: AnimationState;
  size?: number;
  reducedMotion?: boolean;
}

/**
 * Renders one of the 10 characters as lightweight SVG, with the current
 * animation state expressed as a CSS class (see widget.css .nexa-char--*).
 * No external asset files needed, so the widget stays a single script.
 */
export function CharacterSVG({ character, state, size = 72, reducedMotion = false }: Props) {
  const cls = `nexa-char nexa-char--${character.style} nexa-state--${state}${
    reducedMotion ? " nexa-reduced-motion" : ""
  }`;
  const { primary, secondary, accent, skin, glow } = character.palette;

  return (
    <div className={cls} style={{ width: size, height: size }} aria-hidden="true">
      <svg viewBox="0 0 100 100" width={size} height={size}>
        {glow && (
          <circle className="nexa-char__glow" cx="50" cy="52" r="40" fill={glow} opacity="0.25" />
        )}

        {/* body */}
        <ellipse className="nexa-char__body" cx="50" cy="78" rx="26" ry="18" fill={primary} />

        {character.style === "human" && (
          <>
            <circle className="nexa-char__head" cx="50" cy="42" r="22" fill={skin || "#E8B892"} />
            <path className="nexa-char__hair" d="M28 38 Q50 14 72 38 Q70 26 50 24 Q30 26 28 38 Z" fill={secondary} />
            <circle className="nexa-char__eye nexa-char__eye--l" cx="41" cy="42" r="3" fill="#20242B" />
            <circle className="nexa-char__eye nexa-char__eye--r" cx="59" cy="42" r="3" fill="#20242B" />
            <path className="nexa-char__mouth" d="M42 52 Q50 58 58 52" stroke={accent} strokeWidth="3" fill="none" strokeLinecap="round" />
            <path className="nexa-char__armL" d="M28 76 Q14 70 18 58" stroke={primary} strokeWidth="8" fill="none" strokeLinecap="round" />
            <path className="nexa-char__armR" d="M72 76 Q86 70 82 58" stroke={primary} strokeWidth="8" fill="none" strokeLinecap="round" />
          </>
        )}

        {character.style === "robot" && (
          <>
            <rect className="nexa-char__head" x="28" y="20" width="44" height="34" rx="10" fill={secondary} stroke={accent} strokeWidth="2" />
            <rect className="nexa-char__eye nexa-char__eye--l" x="36" y="34" width="8" height="8" rx="2" fill={accent} />
            <rect className="nexa-char__eye nexa-char__eye--r" x="56" y="34" width="8" height="8" rx="2" fill={accent} />
            <rect className="nexa-char__mouth" x="40" y="46" width="20" height="3" rx="1.5" fill={accent} />
            <line className="nexa-char__antenna" x1="50" y1="20" x2="50" y2="8" stroke={accent} strokeWidth="2" />
            <circle cx="50" cy="6" r="3" fill={accent} />
          </>
        )}

        {character.style === "floating" && (
          <>
            <circle className="nexa-char__head" cx="50" cy="48" r="26" fill="url(#orbitGrad)" />
            <defs>
              <radialGradient id="orbitGrad" cx="50%" cy="40%" r="60%">
                <stop offset="0%" stopColor={accent} />
                <stop offset="100%" stopColor={primary} />
              </radialGradient>
            </defs>
            <circle className="nexa-char__ring" cx="50" cy="48" r="34" fill="none" stroke={accent} strokeWidth="1.5" opacity="0.6" />
            <circle className="nexa-char__eye nexa-char__eye--l" cx="42" cy="46" r="3" fill="#0D0B1A" />
            <circle className="nexa-char__eye nexa-char__eye--r" cx="58" cy="46" r="3" fill="#0D0B1A" />
          </>
        )}

        {character.style === "fictional-tech" && (
          <>
            <circle className="nexa-char__head" cx="50" cy="42" r="24" fill={primary} />
            <circle className="nexa-char__eye nexa-char__eye--l" cx="40" cy="40" r="6" fill="#fff" />
            <circle className="nexa-char__eye nexa-char__eye--l-pupil" cx="40" cy="40" r="3" fill="#20242B" />
            <circle className="nexa-char__eye nexa-char__eye--r" cx="60" cy="40" r="6" fill="#fff" />
            <circle className="nexa-char__eye nexa-char__eye--r-pupil" cx="60" cy="40" r="3" fill="#20242B" />
            <path className="nexa-char__mouth" d="M40 54 Q50 62 60 54" stroke={accent} strokeWidth="3" fill="none" strokeLinecap="round" />
            <circle cx="30" cy="20" r="4" fill={accent} className="nexa-char__spark nexa-char__spark--1" />
            <circle cx="70" cy="18" r="3" fill={accent} className="nexa-char__spark nexa-char__spark--2" />
          </>
        )}

        {character.style === "humanoid" && (
          <>
            <path className="nexa-char__head" d="M32 42 Q50 10 68 42 Q68 60 50 64 Q32 60 32 42 Z" fill={secondary} />
            <rect className="nexa-char__eye nexa-char__eye--l" x="38" y="36" width="6" height="2.5" rx="1.25" fill={accent} />
            <rect className="nexa-char__eye nexa-char__eye--r" x="56" y="36" width="6" height="2.5" rx="1.25" fill={accent} />
            <line className="nexa-char__mouth" x1="44" y1="50" x2="56" y2="50" stroke={accent} strokeWidth="2" strokeLinecap="round" />
          </>
        )}

        {character.style === "creature" && (
          <>
            <circle className="nexa-char__head" cx="50" cy="44" r="25" fill={primary} />
            <ellipse className="nexa-char__earL" cx="30" cy="26" rx="6" ry="10" fill={accent} />
            <ellipse className="nexa-char__earR" cx="70" cy="26" rx="6" ry="10" fill={accent} />
            <circle className="nexa-char__eye nexa-char__eye--l" cx="41" cy="44" r="4" fill="#2B2630" />
            <circle className="nexa-char__eye nexa-char__eye--r" cx="59" cy="44" r="4" fill="#2B2630" />
            <path className="nexa-char__mouth" d="M42 54 Q50 60 58 54" stroke="#2B2630" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          </>
        )}
      </svg>
    </div>
  );
}
