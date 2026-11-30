import { findAncestorValues } from "../../../query-cascader/query-cascader.utilities";

import type { FacetMenu } from "./facet-chip-menu.types";
import type { CascaderNode } from "@codebase/presentation";

// 🔏 Private Functions

// 🌎 Public Functions

/**
 * The menu of a chip: the whole list, its chip's values picked, and the row newly picked handed on; clearing the row picked is none.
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
