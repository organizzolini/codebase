import type { SortDirection } from "../../../graphql/generated/operations";
import type { QueryFacetEllipsisCapabilities } from "../../../hooks/query-strip/use-query-facet-ellipsis/use-query-facet-ellipsis.types";
import type { QueryMenuTreeProperties } from "../query-menu-tree/query-menu-tree";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

// 🏷️ Types

/** One facet: its button, its tree and its ellipsis. */
export interface QueryFacetModel {
  /**
   * A sort's direction, drawn as an arrow.
   */
  direction?: SortDirection | undefined;
  /**
   * What the facet's ellipsis can do; the facet has no ellipsis when absent.
   */
  ellipsis?: QueryFacetEllipsisCapabilities | undefined;
  icon?: ReactNode;
  key: string;
  label: string;
  /**
   * The tree the button opens; the button is plain when absent.
   */
  menu?: QueryMenuModel | undefined;
  /**
   * The full path, for the tooltip.
   */
  title?: string | undefined;
}

/** A tree's props, minus how it is drawn. */
export type QueryMenuModel = Omit<QueryMenuTreeProperties, "className">;

/** What a strip's hook gives, which its view only renders. */
export interface QueryStripModel {
  /**
   * Whether picking a row closes the menu, as a single-pick strip does.
   */
  closeOnPick?: boolean | undefined;
  /**
   * The facet buttons after the opener, in order.
   */
  facets: readonly QueryFacetModel[];
  /**
   * What the opener's tooltip says.
   */
  hint?: string | undefined;
  /**
   * The symbol that leads the opener's title.
   */
  icon: LucideIcon;
  /**
   * The tree the opener opens.
   */
  menu: QueryMenuModel;
  /**
   * The facet names, which a folded strip counts.
   */
  names: readonly string[];
  title: string;
}
