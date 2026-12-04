import type {
  FilterField,
  FilterNode,
  FilterRule,
} from "../../../components/gallery/gallery-filters/components/filter-model/filter-model.types";
import type {
  GalleryFilterNode,
  GalleryFilterRule,
} from "../../../components/gallery/gallery-filters/components/filter-query/filter-query.types";

// 🏷️ Types

/**
 * Reads the finished rules and groups a link holds.
 */
export interface UseLinkNodesResult {
  /**
   * The fields by key.
   */
  toFieldMap: (
    fields: readonly FilterField[],
  ) => ReadonlyMap<string, FilterField>;
  /**
   * Reads the finished rules and groups under a group.
   */
  toLinkNodes: (
    nodes: readonly GalleryFilterNode[],
    fields: ReadonlyMap<string, FilterField>,
  ) => FilterNode[];
  /**
   * Reads one rule as the link holds it.
   */
  toLinkRule: (
    node: GalleryFilterRule,
    fields: ReadonlyMap<string, FilterField>,
  ) => FilterRule | undefined;
  // TODO: Declare what the hook returns.
}
