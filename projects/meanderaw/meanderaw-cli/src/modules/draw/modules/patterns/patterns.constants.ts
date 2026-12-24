import { PATTERNS_SLUG } from "../../../tags/modules/tag-definitions/tag-definitions.constants";

// 🔐 Private Constants

// 🔑 Public Constants

/** A view's condition naming its pattern: any of one tag. */
export const PATTERN_VIEW_CONDITION = {
  field: PATTERNS_SLUG,
  operator: "is",
} as const;
