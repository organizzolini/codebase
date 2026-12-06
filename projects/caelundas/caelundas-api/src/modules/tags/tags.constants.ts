// 🔐 Private Constants

// 🔑 Public Constants

/** Tags the data lists beside Zodiac that a facet menu draws inside it. */
export const ZODIAC_DIMENSIONS: readonly string[] = [
  "Element",
  "Modality",
  "Polarity",
];

/** The name of the tag the dimensions nest inside. */
export const ZODIAC_NAME = "Zodiac";

/** Prefix of a tag root's field id. */
export const TAG_ROOT_PREFIX = "tag:";

/** Compares text counting digits as numbers: "Harmonic 2" precedes "Harmonic 10". */
export const NATURAL_COLLATOR = new Intl.Collator("en-US", { numeric: true });

/** Separates the names of a tag's path. */
export const PATH_SEPARATOR = " / ";

/** Width a rank is zero-padded to in a rank path. */
export const RANK_WIDTH = 5;

/** The tag flag that offers a tag to each operation. */
export const FACET_FLAGS = {
  filter: "isFilterable",
  group: "isGroupable",
  select: "isSelectable",
  sort: "isSortable",
} as const;

/** Path of the tag whose events last. */
export const PROGRESSIVE_TAG_PATH = "Temporality / Progressive";
