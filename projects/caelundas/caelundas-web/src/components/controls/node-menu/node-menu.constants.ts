import { CornerDownRight, Leaf, Network } from "lucide-react";

import type { NodeRelation } from "./node-menu.types";
import type { LucideIcon } from "lucide-react";

// ♟️ Constants

/** The tags a node menu takes: children, descendants or leaves. */
export const NODE_RELATIONS: readonly {
  Icon: LucideIcon;
  relation: NodeRelation;
}[] = [
  { Icon: CornerDownRight, relation: "children" },
  { Icon: Network, relation: "descendants" },
  { Icon: Leaf, relation: "leaves" },
];

/** The small, muted chip counting the tags picked beneath a parent. */
export const COUNT_BADGE_CLASS_NAME =
  "bg-muted text-muted-foreground ms-2 shrink-0 rounded-sm px-1 text-[0.6875rem] leading-4 whitespace-nowrap tabular-nums";

/** A menu item's box at rest, as the list's checkboxes are drawn. */
export const BOX_CLASS_NAME =
  "border-input flex size-4 shrink-0 items-center justify-center border";

/** What a ticked or dashed box adds: the solid fill, its mark pinned. */
export const BOX_ON_CLASS_NAME =
  "bg-primary border-primary text-primary-foreground! **:text-primary-foreground!";
