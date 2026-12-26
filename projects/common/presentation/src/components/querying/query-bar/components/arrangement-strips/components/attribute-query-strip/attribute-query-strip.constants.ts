import { ArrowUpDown, Filter, Layers, type LucideIcon } from "lucide-react";

import type { AttributeStrip } from "../../../attribute-menu/attribute-menu.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The slug of the root holding the sorts that are no attributes. */
export const RESULTS_ROOT = "sorting-results";

/** Each strip's title and icon. */
export const ATTRIBUTE_STRIPS: Readonly<
  Record<AttributeStrip, { icon: LucideIcon; title: string }>
> = {
  filter: { icon: Filter, title: "Filter" },
  group: { icon: Layers, title: "Group" },
  sort: { icon: ArrowUpDown, title: "Sort" },
};
