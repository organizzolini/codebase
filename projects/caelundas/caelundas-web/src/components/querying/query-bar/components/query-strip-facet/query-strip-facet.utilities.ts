import { findAncestorValues } from "../../../../controls/query-cascader/query-cascader.utilities";

import type { FacetMenu } from "./query-strip-facet.types";
import type { CascaderNode } from "@codebase/presentation";

// 🔏 Private Functions

// 🌎 Public Functions

/**
 * The menu of a one-row chip: the whole list, its row picked, the newly picked row handed on.
 */
export function createFacetMenu(
  items: readonly CascaderNode[],
  context: Readonly<{
    defaultExpanded?: readonly string[] | undefined;
    onPick: (picked: string) => void;
    relationSelection?:
      | undefined
      | { onValueChange: (value: string[]) => void; value: readonly string[] };
    selectable?: ((node: CascaderNode) => boolean) | undefined;
    value: readonly string[];
    verb?: string | undefined;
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
    relationSelection: context.relationSelection,
    selectable: context.selectable,
    value: context.value,
    verb: context.verb,
  };
}

/**
 * The menu of a several-tag chip: the whole list, its tags ticked, a box press handed on.
 */
export function createTagsMenu(
  items: readonly CascaderNode[],
  context: Readonly<{
    defaultExpanded?: readonly string[] | undefined;
    onPick: (ticked: string[]) => void;
    selectable?: ((node: CascaderNode) => boolean) | undefined;
    value: readonly string[];
    verb?: string | undefined;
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
    many: true,
    onValueChange: context.onPick,
    selectable: context.selectable,
    value: context.value,
    verb: context.verb,
  };
}
