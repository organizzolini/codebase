// 🔐 Private Constants

// 🔑 Public Constants

/** Prefix of a tag root's field id. */
export const TAG_ROOT_PREFIX = "tag:";

/** Compares text counting digits as numbers: "Harmonic 2" precedes "Harmonic 10". */
export const NATURAL_COLLATOR = new Intl.Collator("en-US", { numeric: true });

/** Joins a tag path's slugs. */
export const PATH_SEPARATOR = "_";

/** Width a rank is zero-padded to in a rank path. */
export const RANK_WIDTH = 5;

/** The tag flag that offers a tag to each operation. */
export const FACET_FLAGS = {
  group: "isGroupable",
  select: "isSelectable",
  sort: "isSortable",
} as const;

/** Path of the tag whose events last. */
export const PROGRESSIVE_TAG_PATH = "temporality_progressive";
