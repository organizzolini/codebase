import { ALL_TAGS_FIELD } from "../use-group-query/event-groups.constants";

import type { TagMenuFlag } from "../../../calendar-frame/events-api.types";
import type { UseFacetTreeProperties } from "./use-facet-tree.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The flag each menu reads, and whether it lists leaf tags. */
export const FACET_MENUS: Readonly<
  Record<
    UseFacetTreeProperties["capability"],
    { flag: TagMenuFlag; leaves: boolean }
  >
> = {
  filter: { flag: "isFilterable", leaves: true },
  group: { flag: "isGroupable", leaves: true },
  select: { flag: "isSelectable", leaves: false },
  sort: { flag: "isSortable", leaves: false },
};

/** The row above the tag roots. */
export const TAG_PARENT = {
  description: "Every tag root, in order.",
  keywords: ["tags"],
  label: "Tag",
  value: ALL_TAGS_FIELD,
};
