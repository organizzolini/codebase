// 🏷️ Types

import type { QueryFacetButtonProperties } from "../../components/query-facet-button/query-facet-button";
import type { QueryFacetEllipsisProperties } from "../../components/query-strip/components/query-facet/components/query-facet-ellipsis/query-facet-ellipsis";
import type {
  QueryFacetModel,
  QueryFacetSegmentModel,
  QueryMenuModel,
} from "../../components/query-strip/query-strip.types";
import type { CascaderNode } from "@codebase/presentation";
import type { ReactNode } from "react";

/** The list a facet's menu opens, its facet's rows ticked. */
export interface FacetMenu {
  /**
   * The values of the branches open at first.
   */
  defaultExpanded?: readonly string[] | undefined;
  items: readonly CascaderNode[];
  /**
   * Whether the list ticks several tags, else picks one row.
   */
  many?: boolean | undefined;
  onValueChange: (value: string[]) => void;
  relationSelection?:
    | undefined
    | { onValueChange: (value: string[]) => void; value: readonly string[] };
  selectable?: ((node: CascaderNode) => boolean) | undefined;
  value: readonly string[];
  verb?: string | undefined;
}

/**
 * What a one-row facet's menu is made from.
 */
export interface FacetMenuContext {
  /**
   * The values of the branches open at first.
   */
  defaultExpanded?: readonly string[] | undefined;
  /**
   * What is handed the newly picked row.
   */
  onPick: (picked: string) => void;
  /**
   * Selection used by branch actions when individual rows pick only one item.
   */
  relationSelection?:
    | undefined
    | { onValueChange: (value: string[]) => void; value: readonly string[] };
  /**
   * Whether a row can be picked.
   */
  selectable?: ((node: CascaderNode) => boolean) | undefined;
  /**
   * The values the facet holds.
   */
  value: readonly string[];
  /**
   * What each branch's ellipsis menu does with the tags it takes.
   */
  verb?: string | undefined;
}

/**
 * What a several-tag facet's menu is made from.
 */
export interface TagsMenuContext {
  /**
   * The values of the branches open at first.
   */
  defaultExpanded?: readonly string[] | undefined;
  /**
   * What is handed the rows ticked after a box press.
   */
  onPick: (ticked: string[]) => void;
  /**
   * Whether a row can be ticked.
   */
  selectable?: ((node: CascaderNode) => boolean) | undefined;
  /**
   * The values the facet holds.
   */
  value: readonly string[];
  /**
   * What each branch's ellipsis menu does with the tags it takes.
   */
  verb?: string | undefined;
}

/**
 * The menus a facet opens.
 */
export interface UseQueryStripFacetResult {
  /**
   * The facet's ellipsis, named by its full path where it has one.
   */
  createEllipsis: (
    facet: QueryFacetModel,
  ) => QueryFacetEllipsisProperties | undefined;
  /**
   * The menu of a one-row facet, its row picked.
   */
  createFacetMenu: (
    items: readonly CascaderNode[],
    context: Readonly<FacetMenuContext>,
  ) => FacetMenu;
  /**
   * A facet's menu as the props of the tree it opens.
   */
  createMenuModel: (menu: FacetMenu, placeholder: string) => QueryMenuModel;
  /**
   * What a button opens in place of a tree; a function draws it once handed a way to close.
   */
  createPanel: (
    panel: QueryFacetSegmentModel["panel"],
    close: () => void,
  ) => ReactNode;
  /**
   * The button of a facet or segment, an icon-only one named by its label.
   */
  createSegmentButton: (
    model: Readonly<
      Pick<
        QueryFacetModel,
        "className" | "icon" | "iconOnly" | "label" | "onPress" | "title"
      >
    >,
  ) => QueryFacetButtonProperties;
  /**
   * The menu of a several-tag facet, its tags ticked.
   */
  createTagsMenu: (
    items: readonly CascaderNode[],
    context: Readonly<TagsMenuContext>,
  ) => FacetMenu;
  /**
   * The values after a change, with earlier ones the list does not offer kept.
   */
  keepHiddenValues: (
    next: readonly string[],
    previous: readonly string[],
    items: readonly CascaderNode[],
  ) => string[];
}
