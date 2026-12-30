// 🔐 Private Constants

// 🔑 Public Constants

/** Prefix of an attribute root's field id. */
export const ATTRIBUTE_ROOT_PREFIX = "attribute:";

/** Compares text counting digits as numbers: "Harmonic 2" precedes "Harmonic 10". */
export const NATURAL_COLLATOR = new Intl.Collator("en-US", { numeric: true });

/** The number a name ends in, such as the 6 of "Harmonic 6", which compares as one. */
export const TRAILING_NUMBER_PATTERN = /\d+$/u;

/** The weekdays from Sunday, the numbering of the weekday keys. */
export const WEEKDAY_NAMES: readonly string[] = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

/** Joins an attribute path's slugs. */
export const PATH_SEPARATOR = "_";

/** The field whose values keep a name another shares: a body's name is its own. */
export const BODY_KEY = "body";

/** Width a rank is zero-padded to in a rank path. */
export const RANK_WIDTH = 5;

/** The attribute flag that offers an attribute to each operation. */
export const FACET_FLAGS = {
  group: "isGroupable",
  select: "isSelectable",
  sort: "isSortable",
} as const;

/** Key of the attribute whose events last. */
export const PROGRESSIVE_ATTRIBUTE_KEY = "temporality-progressive";
