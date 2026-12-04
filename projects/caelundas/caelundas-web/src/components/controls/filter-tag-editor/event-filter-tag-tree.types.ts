import type { NodeRelation, NodeState } from "../node-menu/node-menu.types";
import type { FilterOption } from "@codebase/presentation";

// 🏷️ Types

/**
 * A tag's pick state: checked, partial, or unchecked.
 */
export type TagCheckState = "checked" | "partial" | "unchecked";

/**
 * A tag option's depth beneath the root, and its name.
 */
export interface TagOptionData {
  depth: number;
  name: string;
  note?: string;
}

/**
 * Where each tag's subtree ends, and which tags are leaves.
 */
export interface TagShape {
  end: number[];
  leaf: boolean[];
}

/**
 * One tag picker row: a tag, its depth, and open state.
 */
export interface TagTreeRow {
  depth: number;
  /**
   * Whether the tag has tags beneath it to open.
   */
  hasChildren: boolean;
  isExpanded: boolean;
  /**
   * Whether the tag only opens: its menu leaves it out, but tags beneath it are offered.
   */
  isFolder: boolean;
  item: FilterOption;
  name: string;
  /**
   * How many of the tags each of its menu's items takes are picked.
   */
  nodeStates: Record<NodeRelation, NodeState>;
  /**
   * How many of the tags beneath this one are picked.
   */
  selectedBelow: number;
  /**
   * Whether the tag is picked, partly picked through the tags beneath it, or
   * not picked.
   */
  state: TagCheckState;
  /**
   * How many tags lie beneath this one, never a folder, each once.
   */
  totalBelow: number;
}
