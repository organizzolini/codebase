import { PATTERNS_SLUG } from "../../../tags/modules/tag-definitions/tag-definitions.constants";

// 🔐 Private Constants

// 🔑 Public Constants

/** How a view's condition names its pattern: the group is any of one tag. */
export const PATTERN_VIEW_CONDITION = {
  field: PATTERNS_SLUG,
  operator: "is",
} as const;
