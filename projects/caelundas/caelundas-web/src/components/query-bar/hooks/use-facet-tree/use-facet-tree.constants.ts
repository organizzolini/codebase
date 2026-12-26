import type { AttributeMenuFlag } from "../../../calendar-frame/events-api.types";
import type { UseFacetTreeProperties } from "./use-facet-tree.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The flag each menu reads. */
export const FACET_MENUS: Readonly<
  Record<UseFacetTreeProperties["capability"], AttributeMenuFlag>
> = {
  filter: "isFilterable",
  group: "isGroupable",
  select: "isSelectable",
  sort: "isSortable",
};

/** Leads the slug of a menu heading, which only gathers fields. */
export const HEADING_PREFIX = "heading:";

/** Leads the slug of a section, which only gathers a field's values. */
export const SECTION_PREFIX = "section:";
