import type { PlaceKind } from "./open-places.types";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * What marks an open id that closes its group in its place.
 */
export const CLOSED_PREFIX = "!";

/**
 * What stands for every group of a place.
 */
export const EVERY_GROUP = "/*";

/**
 * An open id's parts: whether it closes, its place, then its group.
 */
export const OPEN_ENTRY = /^(!?)(.*?)(\/(?:\d+:.*|\*))$/u;

/**
 * What names each kind of place, before its day.
 */
export const PLACE_PREFIXES: Readonly<Record<PlaceKind, string>> = {
  "all-day": "a",
  day: "",
  month: "m",
  week: "w",
};
