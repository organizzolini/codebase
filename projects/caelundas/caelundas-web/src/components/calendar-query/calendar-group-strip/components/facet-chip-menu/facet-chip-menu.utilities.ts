import {
  findCascaderItem,
  keepHiddenValues,
} from "../../../query-cascader/query-cascader.utilities";

import type { FacetMenu } from "./facet-chip-menu.types";
import type { CascaderNode } from "@codebase/presentation";

// 🔏 Private Functions

// 🌎 Public Functions

/**
 * The menu of the tags beneath a facet's row, which keeps the other values when one is picked; none when nothing lies beneath it.
 */
export function createFacetMenu(
  items: readonly CascaderNode[],
  facet: string,
  context: Readonly<{
    onChange: (next: string[]) => void;
    selectable?: ((node: CascaderNode) => boolean) | undefined;
    value: readonly string[];
  }>,
): FacetMenu | undefined {
  const children = findCascaderItem(items, facet)?.children ?? [];

  if (children.length === 0) {
    return undefined;
  }

  return {
    items: children,
    onValueChange: (next) => {
      // The list hands back every value it was given, so the hidden ones come twice.
      context.onChange([
        ...new Set(keepHiddenValues(next, context.value, children)),
      ]);
    },
    selectable: context.selectable,
    value: context.value,
  };
}
