// 🏷️ Types

/** Which tags beneath a tag a menu item takes. */
export type NodeRelation = "children" | "descendants" | "leaves";

/** How many of an item's tags are picked: all, some or none. */
export type NodeState = "checked" | "indeterminate" | "unchecked";
