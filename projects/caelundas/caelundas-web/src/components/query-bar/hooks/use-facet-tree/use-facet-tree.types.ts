import type { FacetFieldsFragment } from "../../../../graphql/generated/operations";
import type { LayoutName } from "../../components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type { EventGroupField } from "../use-group-query/event-groups.types";
import type { CascaderNode } from "@codebase/presentation";

// 🏷️ Types

/**
 * One tag's row in a menu, with its depth beneath the root.
 */
export interface TagItemRow {
  depth: number;
  id: string;
  node: CascaderNode;
}

/**
 * What the tree is built from.
 */
export interface UseFacetTreeProperties {
  /**
   * The menu the tree is for.
   */
  capability: "filter" | "group" | "select" | "sort";
  facets: readonly FacetFieldsFragment[];
  /**
   * Whether the selected columns limit the tag roots listed.
   */
  isLimited?: boolean;
  /**
   * The layout whose date groups the tree lists; every one when absent.
   */
  layout?: LayoutName | undefined;
  /**
   * The link's columns, the default ones when absent.
   */
  selected?: readonly string[] | undefined;
}

/**
 * The option tree of a menu.
 */
export interface UseFacetTreeResult {
  /**
   * The group fields of the facets, which the tree is built from.
   */
  fields: EventGroupField[];
  /**
   * The Tag row, then Start and End rows.
   */
  items: CascaderNode[];
}
