// 🔐 Private Constants

// 🔑 Public Constants

/** What a filter rule's operator button says for each operator. */
export const OPERATOR_NAMES = {
  any: "is any of",
  none: "is none of",
} as const;

/** Leads the value of a numeric field in the filter menus. */
export const RANGE_PREFIX = "range:";

/** Leads the value of a text attribute in the filter menus. */
export const TEXT_PREFIX = "text:";

/** The submenus of attributes without options, by kind. */
export const KINDS = [
  { label: "Range", prefix: RANGE_PREFIX },
  { label: "Text", prefix: TEXT_PREFIX },
] as const;

/** A required filter's only facet keeps its attribute. */
export const KEPT_FACET = { disabled: true, menu: undefined } as const;
