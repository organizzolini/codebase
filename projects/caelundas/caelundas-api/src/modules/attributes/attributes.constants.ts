// 🔐 Private Constants

// 🔑 Public Constants

/** Prefix of an attribute root's field id. */
export const ATTRIBUTE_ROOT_PREFIX = "attribute:";

/** Compares text counting digits as numbers: "Harmonic 2" precedes "Harmonic 10". */
export const NATURAL_COLLATOR = new Intl.Collator("en-US", { numeric: true });

/** Joins an attribute path's slugs. */
export const PATH_SEPARATOR = "_";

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
