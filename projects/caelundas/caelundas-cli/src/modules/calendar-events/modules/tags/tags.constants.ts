// 🔐 Private Constants

// 🔑 Public Constants

/** The generated edge entity of `Tag`, which has no class to name. */
export const TAG_EDGE_ENTITY = "TagEdge";

/**
 * Tag tree roots, never nested; keep to about ten.
 */
export const TAG_ROOT = {
  aspect: "Aspect",
  body: "Body",
  daily: "Daily",
  eclipse: "Eclipse",
  lunar: "Lunar",
  planetary: "Planetary",
  sign: "Sign",
  temporality: "Temporality",
  yearly: "Yearly",
} as const;

/** Raw tags every detector attaches, which tell no event apart from another. */
export const UNCLASSIFIED_RAW_TAGS = ["Astronomy", "Astrology"] as const;
