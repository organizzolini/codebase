// 🏷️ Types

/** Which tags beneath a tag a menu item takes. */
export type NodeRelation = "children" | "descendants" | "leaves";

/** How many of a menu item's tags are picked: all, some or none. */
export type NodeState = "checked" | "indeterminate" | "unchecked";
