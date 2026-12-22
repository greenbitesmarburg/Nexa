import { AnimationState } from '../types';
import { Artwork, HandTarget, Metrics, Pose } from './types';
/** Resolves the pose for a state: shared acting, then the character's own idle stance and quirks. */
export declare function resolvePose(art: Artwork, state: AnimationState): Pose;
/** Two-bone IK: joint angles that put the wrist on the target. Limbs are drawn pointing down (+y). */
export declare function solveArm(m: Metrics, t: HandTarget): [shoulder: number, elbow: number, wrist: number];
