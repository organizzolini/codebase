import { measureSkyfieldLabels } from "../../../../../../hooks/use-skyfield-canvas/hooks/use-skyfield-paint/hooks/use-skyfield-marks/skyfield-labels.utilities";
import {
  ASPECT_PIXELS,
  BODY_PIXELS,
  CONSTELLATION_PIXELS,
} from "../use-skyfield-hover/use-skyfield-hover.constants";

import {
  listAspectItems,
  listBodyItems,
  listEclipseItems,
  listFigureItems,
  listStarItems,
} from "./skyfield-hit-items.utilities";

import type { SkyfieldHitSource } from "./use-skyfield-hit-index.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** Width and height of a hit index's cells. */
export const SKYFIELD_HIT_CELL_PIXELS = 36;

/** Which kind wins where several are in reach, the lowest first. */
export const SKYFIELD_HIT_RANKS = {
  aspect: 3,
  body: 0,
  constellation: 4,
  eclipse: 3,
  label: 1,
  star: 2,
} as const;

/** Screen pixels within which each kind is hit; stars and labels differ. */
export const SKYFIELD_HIT_REACHES = {
  aspect: ASPECT_PIXELS,
  body: BODY_PIXELS,
  constellation: CONSTELLATION_PIXELS,
  eclipse: ASPECT_PIXELS,
} as const;

/** What a pointer can land on, each kind in draw order. */
export const SKYFIELD_HIT_SOURCES: readonly SkyfieldHitSource[] = [
  listBodyItems,
  measureSkyfieldLabels,
  listStarItems,
  listAspectItems,
  listEclipseItems,
  listFigureItems,
];
