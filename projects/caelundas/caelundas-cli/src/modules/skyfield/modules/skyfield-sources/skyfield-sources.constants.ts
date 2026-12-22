import type { SkyfieldFiles } from "../../skyfield.types";

// 🔐 Private Constants

/** d3-celestial's data folder at a fixed commit. */
const CELESTIAL_BASE_URL =
  "https://raw.githubusercontent.com/ofrohn/d3-celestial/7e720a3de062059d4c5400a379146a601d9010e0/data";

// 🔑 Public Constants

/**
 * Where each source is published, pinned to a commit so every run loads the same sky.
 */
export const SKYFIELD_SOURCE_URLS: Readonly<SkyfieldFiles> = {
  borders: `${CELESTIAL_BASE_URL}/constellations.borders.json`,
  constellations: `${CELESTIAL_BASE_URL}/constellations.json`,
  lines: `${CELESTIAL_BASE_URL}/constellations.lines.json`,
  stars:
    "https://raw.githubusercontent.com/astronexus/HYG-Database/c7f7f883fe678cc7680169a50ccd7dcc49b060ce/hyg/CURRENT/hygdata_v41.csv",
};

/**
 * Thrown when a source cannot be downloaded, or lacks something the skyfield
 * is built from.
 */
export class SkyfieldSourceError extends Error {
  override name = "SkyfieldSourceError";
}
