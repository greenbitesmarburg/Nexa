import type { CharacterId } from "../types";
import type { Artwork } from "./types";
import { alex, emma, leo, mia, sophia } from "./humans";
import { echo, lumi, nova, orbit, pixel } from "./beings";

export const ARTWORK: Record<CharacterId, Artwork> = { alex, emma, sophia, leo, mia, nova, orbit, pixel, echo, lumi };
