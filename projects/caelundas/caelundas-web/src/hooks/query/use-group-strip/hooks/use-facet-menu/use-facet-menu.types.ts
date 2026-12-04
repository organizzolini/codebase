import type { FacetMenu } from "../../../../../components/calendar-query/calendar-group-strip/components/facet-chip-menu/facet-chip-menu.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/**
 * Builds the menus of a facet chip and of the tags chip.
 */
export interface UseFacetMenuResult {
  /**
   * The menu of a one-row chip: the whole list, its row picked.
   */
  createFacetMenu: (
    items: readonly CascaderNode[],
    context: Readonly<{
      defaultExpanded?: readonly string[] | undefined;
      onPick: (picked: string) => void;
      selectable?: ((node: CascaderNode) => boolean) | undefined;
      value: readonly string[];
    }>,
  ) => FacetMenu;
  /**
   * The menu of a several-tag chip: the whole list, its tags ticked.
   */
  createTagsMenu: (
    items: readonly CascaderNode[],
    context: Readonly<{
      defaultExpanded?: readonly string[] | undefined;
      onPick: (ticked: string[]) => void;
      selectable?: ((node: CascaderNode) => boolean) | undefined;
      value: readonly string[];
    }>,
  ) => FacetMenu;
  // TODO: Declare what the hook returns.
}
