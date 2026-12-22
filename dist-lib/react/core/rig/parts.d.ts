import { default as React, ReactNode } from 'react';
import { Artwork, Ctx, Effect, HandShape, MouthShape, Pose, Prop } from './types';
/** Blends two #rrggbb colours; shading is derived from the palette rather than hard-coded. */
export declare function mix(a: string, b: string, t: number): string;
export declare const lighten: (c: string, t: number) => string;
export declare const darken: (c: string, t: number) => string;
/** Vertical (default) or angled gradient. */
export declare function Grad({ id, stops, a }: {
    id: string;
    stops: string[];
    a?: number[];
}): React.JSX.Element;
export declare function Radial({ id, stops, c }: {
    id: string;
    stops: [number, string, number?][];
    c?: number[];
}): React.JSX.Element;
/** A posed joint: rotates/moves about its own origin and eases to the next pose. */
export declare function Joint({ x, y, tx, ty, r, className, children }: {
    x?: number;
    y?: number;
    tx?: number;
    ty?: number;
    r: number;
    className?: string;
    children: ReactNode;
}): React.JSX.Element;
/** Tapered limb pointing down from (0,0). */
export declare const limb: (len: number, w1: number, w2: number) => string;
/** Hand with the wrist at (0,0) and fingers towards +y. */
export declare function Hand({ shape, fill, line, s, fingers }: {
    shape: HandShape;
    fill: string;
    line: string;
    s?: number;
    fingers?: 3 | 4;
}): React.JSX.Element;
/** Every shape shares one path structure, so browsers that animate `d` morph and the rest just switch. */
export declare function Mouth({ shape, y, x, line, s, teeth }: {
    shape: MouthShape;
    y: number;
    x?: number;
    line?: string;
    s?: number;
    teeth?: boolean;
}): React.JSX.Element;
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
export declare function Eye({ c, x, y, side, e }: {
    c: Ctx;
    x: number;
    y: number;
    side: 1 | -1;
    e: EyeStyle;
}): React.JSX.Element;
/** Eyebrow: a tapered stroke whose inner end rises with positive rotation. */
export declare function Brow({ c, x, y, side, color, w, h }: {
    c: Ctx;
    x: number;
    y: number;
    side: 1 | -1;
    color: string;
    w?: number;
    h?: number;
}): React.JSX.Element;
/** Overlay cues, positioned around the head from the skeleton's measurements. */
export declare function Effects({ fx, hw, ear, sx, sy, color, cue, maxX }: {
    cue?: Artwork["cue"];
    maxX?: number;
    fx?: Effect;
    hw: number;
    ear: number;
    sx: number;
    sy: number;
    color: string;
}): React.JSX.Element | null;
/** Things held in the acting hand. Drawn in hand space, so it moves with the arm. */
export declare function HeldProp({ prop }: {
    prop?: Prop;
}): React.JSX.Element | null;
/** Product card presented above the open palm. */
export declare function ProductCard({ sx, sy, color }: {
    sx: number;
    sy: number;
    color: string;
}): React.JSX.Element;
export type { Pose };
