import { default as React } from 'react';
import { AnimationState, CharacterDefinition } from './types';
export interface CharacterSVGProps {
    character: CharacterDefinition;
    state: AnimationState;
    size?: number;
    reducedMotion?: boolean;
    /** "full" shows the whole figure, "bust" crops to head and shoulders. "auto" picks by size. */
    view?: "auto" | "full" | "bust";
}
/**
 * Renders one of the 10 characters as inline SVG. Each state is a pose (see rig/poses.ts):
 * joints ease from one pose to the next, and character.css adds the looping motion on top.
 * No external asset files needed, so the widget stays a single script.
 */
export declare function CharacterSVG({ character, state, size, reducedMotion, view }: CharacterSVGProps): React.JSX.Element;
/** Round avatar: the bust on the character's own backdrop. The head may rise out of the circle; the body may not. */
export declare function CharacterAvatar({ size, ...rest }: Omit<CharacterSVGProps, "view">): React.JSX.Element;
