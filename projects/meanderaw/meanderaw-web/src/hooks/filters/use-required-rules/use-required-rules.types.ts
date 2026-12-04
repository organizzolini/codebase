import type { RowsFilter } from "../../../components/gallery/gallery-filters/components/filter-model/filter-model.types";
import type {
  GalleryFilterNode,
  GalleryFilterQuery,
  GalleryFilterRule,
  GalleryFilterValue,
} from "../../../components/gallery/gallery-filters/components/filter-query/filter-query.types";

// 🏷️ Types

/**
 * Finds and restores the rows and repeats rules.
 */
export interface UseRequiredRulesResult {
  /**
   * Puts rows and repeats back at the head of a tree.
   */
  ensureRequiredRules: (query: GalleryFilterQuery) => GalleryFilterQuery;
  /**
   * The rule nodes on rows and on repeats.
   */
  findRequired: (
    nodes: readonly GalleryFilterNode[],
  ) => [GalleryFilterRule | undefined, GalleryFilterRule | undefined];
  /**
   * Whether a node is a rule on rows or repeats.
   */
  isRequiredNode: (node: GalleryFilterNode) => node is GalleryFilterRule;
  /**
   * The two rules every filter holds, rows then repeats.
   */
  toRequiredNodes: (
    rows: RowsFilter,
    repeats: GalleryFilterValue,
  ) => GalleryFilterNode[];
  // TODO: Declare what the hook returns.
}
