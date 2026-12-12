import type {
  QueryFacetModel,
  QueryMenuModel,
} from "../../../../../components/controls/query-strip/query-strip.types";
import type { EventGroupField } from "../../../../../components/querying/query-bar/components/group-strip/components/event-group-model/event-groups.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/**
 * What the columns' facets are built from.
 */
export interface UseSelectColumnsProperties {
  fields: readonly EventGroupField[];
  /**
   * Folds the strip; the Fold option is disabled when absent.
   */
  fold?: (() => void) | undefined;
  /**
   * Writes the columns to the link, given by the strip so the stack stays shallow.
   */
  onChange: (columns: string[]) => void;
  /**
   * The tag roots and tags the menu offers, read by the strip so the stack stays shallow.
   */
  tags: readonly CascaderNode[];
  /**
   * The link's columns.
   */
  value: readonly string[];
}

/**
 * The facet of each column shown, their names and the opener's tree.
 */
export interface UseSelectColumnsResult {
  facets: QueryFacetModel[];
  menu: QueryMenuModel;
  /**
   * The facet names, which a folded strip counts.
   */
  names: string[];
}
