import type {
  NodeRelation,
  NodeState,
} from "../../../components/controls/node-menu/node-menu.types";
import type { MouseEvent, ReactNode, SyntheticEvent } from "react";

// 🏷️ Types

/**
 * What a menu of a tag's children, descendants and leaves needs.
 */
export interface UseNodeMenuResult {
  /**
   * Counts how many of some tags are in the picks.
   */
  countPicked: (tags: readonly string[], value: readonly string[]) => number;
  /**
   * Keeps a press or key from reaching the row beneath.
   */
  keepPress: (event: SyntheticEvent) => void;
  /**
   * Keeps a press to the button alone, and the focus where it was.
   */
  swallowPress: (event: MouseEvent) => void;
  /**
   * Reads a state as the `aria-checked` of its menu item.
   */
  toAriaChecked: (state: NodeState) => "mixed" | boolean;
  /**
   * Draws the picked count right of a tag, or nothing for none.
   */
  toCountBadge: (picked: number, total: number) => ReactNode;
  /**
   * Words the picked count as picked over total, or nothing for none.
   */
  toCountText: (picked: number, total: number) => string | undefined;
  /**
   * Gives the picks after an item is pressed: its tags cleared or added.
   */
  toggleNodeValues: (
    value: readonly string[],
    tags: readonly string[],
  ) => string[];
  /**
   * Words a menu item: its verb, then the tags it takes.
   */
  toNodeMenuLabel: (verb: string, relation: NodeRelation) => string;
  /**
   * Reads how many of an item's tags are picked: all, some or none.
   */
  toNodeState: (value: readonly string[], tags: readonly string[]) => NodeState;
  /**
   * Reads the state of each menu item from its tags and the picks.
   */
  toNodeStates: (
    value: readonly string[],
    relations: Readonly<Record<NodeRelation, readonly string[]>>,
  ) => Record<NodeRelation, NodeState>;
}
