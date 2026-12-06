// 🔐 Private Constants

// 🔑 Public Constants

/** How a measure's rows combine. */
export const AGGREGATE_KINDS = [
  "clipped-sum",
  "clipped-union",
  "count-distinct",
  "distinct-names",
  "distinct-tags",
  "maximum",
  "minimum",
  "period",
  "progressive-max",
  "progressive-min",
  "progressive-percentile",
  "sum",
  "union",
] as const;

/** The operators of an expression node, by how many operands each takes. */
export const EXPRESSION_OPERATORS = {
  add: 2,
  coalesce: 2,
  divide: 2,
  greatest: 2,
  least: 2,
  multiply: 2,
  percent: 2,
  subtract: 2,
} as const;

/** Old metric slugs and what they resolve to now. */
export const METRIC_ALIASES: Readonly<Record<string, string>> = {
  instants: "perfective-events",
  "progressive-duration": "duration",
  spans: "progressive-events",
  "total-duration": "duration",
};

/** What a slug may be made of: lowercase words joined by hyphens. */
export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/u;
