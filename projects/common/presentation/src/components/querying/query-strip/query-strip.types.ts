import type { QueryMenuTreeProperties } from "../query-menu-tree/query-menu-tree";
import type { QuerySortDirection } from "../query-bar/query-bar.types";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

// 🏷️ Types

/** A tree's props, minus how it is drawn. */
export type QueryMenuModel = Omit<QueryMenuTreeProperties, "className">;

/** A button beside a facet's first, with the tree it may open. */
export interface QueryFacetSegmentModel {
  disabled?: boolean | undefined;
  key: string;
  label: string;
  /**
   * The tree the button opens; the button presses plainly when absent.
   */
  menu?: QueryMenuModel | undefined;
  onPress?: (() => void) | undefined;
  /**
   * The full text, for the tooltip and a screen reader.
   */
  title?: string | undefined;
}

/** One facet: its button, the buttons joined to it, and any facets nested beneath. */
export interface QueryFacetModel extends QueryFacetSegmentModel {
  /**
   * Facets drawn beneath this one, as a filter's children.
   */
  children?: readonly QueryFacetModel[] | undefined;
  /**
   * Drawn after the buttons, such as a range's inputs.
   */
  content?: ReactNode;
  /**
   * A sort's direction, drawn as an arrow.
   */
  direction?: QuerySortDirection | undefined;
  segments?: readonly QueryFacetSegmentModel[] | undefined;
}

/** What a strip's component gives, which the view only renders. */
export interface QueryStripModel {
  /**
   * Whether picking a row closes the opener's menu, as a single pick does.
   */
  closeOnPick?: boolean;
  facets: readonly QueryFacetModel[];
  icon: LucideIcon;
  menu: QueryMenuModel;
  title: string;
}
