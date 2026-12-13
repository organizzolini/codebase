import type { TagMenuFlag } from "../../../components/querying/query-bar/components/query-data/components/data-loader/calendar-records.types";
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
  group: { flag: "isGroupable", leaves: true },
  select: { flag: "isSelectable", leaves: false },
  sort: { flag: "isSortable", leaves: false },
};
