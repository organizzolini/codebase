import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** The most times a drawing may repeat the meander's tile. */
export const MAXIMUM_SVG_REPEATS = 24;

/** The repeats of a drawing when `svg` is given none. */
export const DEFAULT_SVG_REPEATS = 1;

/** Validates how many times `svg` repeats the tile. */
export const svgRepeatsSchema = z
  .number()
  .int()
  .min(1)
  .max(MAXIMUM_SVG_REPEATS);
