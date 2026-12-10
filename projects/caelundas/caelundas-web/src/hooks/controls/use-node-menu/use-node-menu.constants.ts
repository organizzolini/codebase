import { CornerDownRight, Leaf, Network } from "lucide-react";

import type { NodeRelation } from "./use-node-menu.types";
import type { LucideIcon } from "lucide-react";

// 🔐 Private Constants

// 🔑 Public Constants

/** The tags a node menu takes: descendants, then children and leaves nested. */
export const NODE_RELATIONS: readonly {
  Icon: LucideIcon;
  indented: boolean;
  relation: NodeRelation;
}[] = [
  { Icon: Network, indented: false, relation: "descendants" },
  { Icon: CornerDownRight, indented: true, relation: "children" },
  { Icon: Leaf, indented: true, relation: "leaves" },
];

/** The small, muted pill counting the tags picked beneath a parent. */
export const COUNT_BADGE_CLASS_NAME =
  "bg-muted text-muted-foreground ms-2 shrink-0 rounded-sm px-1 text-[0.6875rem] leading-4 whitespace-nowrap tabular-nums";
