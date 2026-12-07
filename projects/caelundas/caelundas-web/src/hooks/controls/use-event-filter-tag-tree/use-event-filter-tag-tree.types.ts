import type {
  TagCheckState,
  TagTreeRow,
} from "../../../components/controls/filter-tag-editor/event-filter-tag-tree.types";
import type { NodeRelation } from "../../../components/controls/node-menu/node-menu.types";
import type { TagRowsOptions } from "./hooks/use-tag-rows/use-tag-rows.types";
import type { FilterOption } from "@codebase/presentation";

// 🏷️ Types

/**
 * What the tag picker needs to read the tag tree.
 */
export interface UseEventFilterTagTreeResult {
  /**
   * Finds every tag above any of the given tags.
   */
  findAncestors: (
    items: readonly FilterOption[],
    ids: readonly unknown[],
  ) => Set<string>;
  /**
   * Gives each tag's state for the picks: checked, partial, or unchecked.
   */
  getTagStates: (
    items: readonly FilterOption[],
    selected: readonly unknown[],
  ) => Map<string, TagCheckState>;
  /**
   * Lists the ids a tag's children, descendants or leaves offer to pick.
   */
  listTagRelation: (
    items: readonly FilterOption[],
    id: string,
    relation: NodeRelation,
  ) => string[];
  /**
   * Toggles a tag with everything beneath it; picks are the fewest covering tags.
   */
  toggleTag: (
    items: readonly FilterOption[],
    selected: readonly unknown[],
    id: string,
  ) => string[];
  /**
   * Lays tags out as the picker draws them, depth first.
   */
  toTagTreeRows: (
    items: readonly FilterOption[],
    options: Readonly<TagRowsOptions>,
  ) => TagTreeRow[];
}
