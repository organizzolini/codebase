import { CornerDownRight, Leaf, ListTree } from "lucide-react";

import type { NodeRelation } from "./node-menu.types";
import type { LucideIcon } from "lucide-react";

// ♟️ Constants

/** The tags a node menu takes: children, descendants or leaves. */
export const NODE_RELATIONS: readonly {
  Icon: LucideIcon;
  relation: NodeRelation;
}[] = [
  { Icon: CornerDownRight, relation: "children" },
  { Icon: ListTree, relation: "descendants" },
  { Icon: Leaf, relation: "leaves" },
];
