import { CornerDownRight, Leaf, Network } from "lucide-react";
import { createElement } from "react";

import type { NodeRelation } from "./use-node-menu.types";
import type { ReactNode } from "react";

// 🔐 Private Constants

// 🔑 Public Constants

/** The tags a node menu takes: descendants, then children and leaves nested. */
export const NODE_RELATIONS: readonly {
  icon: ReactNode;
  indented: boolean;
  relation: NodeRelation;
}[] = [
  {
    icon: createElement(Network, { "aria-hidden": "true" }),
    indented: false,
    relation: "descendants",
  },
  {
    icon: createElement(CornerDownRight, { "aria-hidden": "true" }),
    indented: true,
    relation: "children",
  },
  {
    icon: createElement(Leaf, { "aria-hidden": "true" }),
    indented: true,
    relation: "leaves",
  },
];

/** The small, muted pill counting the tags picked beneath a parent. */
export const COUNT_BADGE_CLASS_NAME =
  "bg-muted text-muted-foreground ms-2 shrink-0 rounded-sm px-1 text-[0.6875rem] leading-4 whitespace-nowrap tabular-nums";
