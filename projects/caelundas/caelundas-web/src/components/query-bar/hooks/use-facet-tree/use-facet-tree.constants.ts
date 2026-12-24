import type { TagMenuFlag } from "../../../calendar-frame/events-api.types";
import type { UseFacetTreeProperties } from "./use-facet-tree.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The flag each menu reads. */
export const FACET_MENUS: Readonly<
  Record<UseFacetTreeProperties["capability"], TagMenuFlag>
> = {
  group: "isGroupable",
  select: "isSelectable",
  sort: "isSortable",
};
