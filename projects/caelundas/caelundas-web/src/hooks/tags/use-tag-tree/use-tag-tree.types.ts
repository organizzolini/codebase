import type {
  TagCheckState,
  TagTreeRow,
} from "../../../components/calendar-query/filter-tag-editor/event-filter-tag-tree.types";
import type { FilterOption } from "@codebase/presentation";

// 🏷️ Types

/**
 * Reads a tag tree's rows, picks and ancestors.
 */
export interface UseTagTreeResult {
  /**
   * A short "also Benefic" and a title of full paths for a tag under several parents.
   */
  describeAlsoUnder: (
    item: FilterOption,
  ) => undefined | { text: string; title: string };
  /**
   * Finds every tag above any of the given tags.
   */
  findAncestors: (
    items: readonly FilterOption[],
    ids: readonly unknown[],
  ) => Set<string>;
  /**
   * Each tag's state for the picks.
   */
  getTagStates: (
    items: readonly FilterOption[],
    selected: readonly unknown[],
  ) => Map<string, TagCheckState>;
  /**
   * Reads the other parents of a tag listed under several, as paths.
   */
  readAlsoUnder: (item: FilterOption) => readonly string[];
  /**
   * Whether a tag option is a folder: listed to open its tags.
   */
  readFolder: (item: FilterOption) => boolean;
  /**
   * Toggles a tag with everything beneath it, then the tags above follow.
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
    options: Readonly<{
      expanded: ReadonlySet<string>;
      selected: readonly unknown[];
      showAll: boolean;
      /**
       * Each tag's check state: picking a tag takes everything beneath it.
       */
      states?: ReadonlyMap<string, TagCheckState>;
    }>,
  ) => TagTreeRow[];
  // TODO: Declare what the hook returns.
}
