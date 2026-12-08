import type { NodeRelation } from "../../../../../../../components/controls/node-menu/node-menu.types";
import type {
  ParentContext,
  PickModel,
} from "../../../../../../../components/controls/query-cascader/query-cascader.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/**
 * What a list's parent rows draw: boxes, counts and menus.
 */
export interface UseQueryCascaderParentResult {
  /**
   * Each branch's rows that can be picked: children, descendants and leaves.
   */
  listBranchRelations: (
    items: readonly CascaderNode[],
    canPick: (node: CascaderNode) => boolean,
  ) => Map<string, Record<NodeRelation, string[]>>;
  /**
   * A parent's box state: ticked when the parent itself is picked.
   */
  toBoxState: (
    node: CascaderNode,
    context: Readonly<ParentContext>,
  ) => "checked" | "empty";
  /**
   * The picks after a press on a parent's box.
   */
  toggleParentBox: (
    node: CascaderNode,
    context: Readonly<ParentContext>,
  ) => string[];
  /**
   * The rows with each branch's picked count and, given a verb, a menu.
   */
  toNodeMenuItems: (
    items: readonly CascaderNode[],
    context: Readonly<{
      onValueChange: (value: string[]) => void;
      relations: ReadonlyMap<
        string,
        Readonly<Record<NodeRelation, readonly string[]>>
      >;
      relationSelection?:
        | undefined
        | {
            onValueChange: (value: string[]) => void;
            value: readonly string[];
          };
      value: readonly string[];
      verb: string | undefined;
    }>,
  ) => CascaderNode[];
  /**
   * The rows with a box at every parent's head; presses pick the parent.
   */
  toParentItems: (
    items: readonly CascaderNode[],
    context: Readonly<ParentContext>,
  ) => CascaderNode[];
  /**
   * The rows with a count and menu at every branch given a verb or box.
   */
  withNodeMenus: (
    rows: readonly CascaderNode[],
    items: readonly CascaderNode[],
    context: Readonly<{
      model: PickModel;
      onValueChange: (value: string[]) => void;
      parentBoxes?: boolean | undefined;
      relationSelection?:
        | undefined
        | {
            onValueChange: (value: string[]) => void;
            value: readonly string[];
          };
      value: readonly string[];
      verb?: string | undefined;
    }>,
  ) => CascaderNode[];
}
