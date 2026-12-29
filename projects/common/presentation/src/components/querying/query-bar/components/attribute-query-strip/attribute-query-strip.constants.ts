import type { AttributeStrip } from "../attribute-menu/attribute-menu.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The slug of the root holding the sorts that are no attributes. */
export const RESULTS_ROOT = "sorting-results";

/** Each strip's title. */
export const ATTRIBUTE_STRIP_TITLES: Readonly<Record<AttributeStrip, string>> =
  {
    filter: "Filter",
    group: "Group",
    sort: "Sort",
  };
