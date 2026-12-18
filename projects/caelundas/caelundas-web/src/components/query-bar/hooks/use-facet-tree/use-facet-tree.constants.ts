import type { TagMenuFlag } from "../../../index-calendar/components/layout-groups-provider/hooks/use-kept-groups/events-api.types";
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
