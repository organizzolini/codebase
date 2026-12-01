import { findAncestorValues } from "../../../query-cascader/query-cascader.utilities";
import { onOfferedBranch } from "../../calendar-group-strip-items.utilities";

import type { FacetMenu } from "./facet-chip-menu.types";
import type { CascaderNode } from "@codebase/presentation";

// 🔏 Private Functions

// 🌎 Public Functions

/**
 * The menu of a chip that stands for one row: the whole list, its row picked, and the row newly picked handed on; clearing the row picked is none.
 */
export function createFacetMenu(
  items: readonly CascaderNode[],
  context: Readonly<{
    defaultExpanded?: readonly string[] | undefined;
    onPick: (picked: string) => void;
    selectable?: ((node: CascaderNode) => boolean) | undefined;
    value: readonly string[];
  }>,
): FacetMenu {
  return {
    // The branches above the picked row open too, so what is picked shows.
    defaultExpanded: [
      ...new Set([
        ...(context.defaultExpanded ?? []),
        ...findAncestorValues(items, context.value),
      ]),
    ],
    items,
    onValueChange: (next) => {
      // The list hands back every value it was given along with the new one.
      const picked = next.find((value) => !context.value.includes(value));

      if (picked !== undefined) {
        context.onPick(picked);
      }
    },
    selectable: context.selectable,
    value: context.value,
  };
}

/**
 * The menu of a chip that stands for several tags: the whole list, its chip's tags ticked, a press on a box handed on as the tags then ticked, and a branch's name pressed as that tag alone.
 */
export function createTagsMenu(
  items: readonly CascaderNode[],
  context: Readonly<{
    defaultExpanded?: readonly string[] | undefined;
    onOnly: (picked: string) => void;
    onPick: (ticked: string[]) => void;
    selectable?: ((node: CascaderNode) => boolean) | undefined;
    value: readonly string[];
  }>,
): FacetMenu {
  return {
    // The branches above the ticked rows open too, so what is ticked shows.
    defaultExpanded: [
      ...new Set([
        ...(context.defaultExpanded ?? []),
        ...findAncestorValues(items, context.value),
      ]),
    ],
    items,
    onBranchName: onOfferedBranch(items, context.onOnly),
    onValueChange: context.onPick,
    selectable: context.selectable,
    value: context.value,
  };
}
