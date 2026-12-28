import type { DrawnPlaces, PlaceKind } from "./use-open-query.types";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * No group open: what the link gives when it holds none.
 */
export const EMPTY_OPEN: readonly string[] = [];

/**
 * Most ids the link keeps open; the API's cap on parents.
 */
export const MAXIMUM_OPEN_GROUPS = 256;

/**
 * What marks an open id that closes its group in its place.
 */
export const CLOSED_PREFIX = "!";

/**
 * What stands for every group of a place.
 */
export const EVERY_GROUP = "/*";

/**
 * What tells a whole place's entries: of every level, or of one.
 */
export const EVERY_GROUP_ENTRY = /\/(?:\d+:)?\*$/u;

/**
 * A group's level, read from its id's last part.
 */
export const GROUP_LEVEL = /^.*\/(\d+):.*$/u;

/**
 * An open id's parts: whether it closes, its place, then its group.
 */
export const OPEN_ENTRY = /^(!?)(.*?)(\/(?:\d+:.*|\*))$/u;

/**
 * How many months a year's bar spans, by its place's first letter.
 */
export const PLACE_MONTHS: Readonly<Record<string, number>> = {
  h: 6,
  q: 3,
  y: 12,
};

/**
 * What names each kind of place, before its day.
 */
export const PLACE_PREFIXES: Readonly<Record<PlaceKind, string>> = {
  "all-day": "a",
  block: "b",
  day: "",
  half: "h",
  month: "m",
  quarter: "q",
  week: "w",
  year: "y",
};

/**
 * The places each layout reads, such as `2026-03-15` or `2026-03`.
 */
export const READ_PLACES: Readonly<Record<DrawnPlaces, RegExp>> = {
  "all-day": /^a/u,
  month: /^(?:\d{4}-\d{2}-|[mw])/u,
  week: /^[aw]/u,
  year: /^(?:\d{4}-(?:0[1-9]|1[0-2])$|[hqy]\d{4}-(?:0[1-9]|1[0-2])-01$)/u,
};
