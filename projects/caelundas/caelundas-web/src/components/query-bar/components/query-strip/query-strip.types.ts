import type { SortDirection } from "../../../../graphql/generated/operations";
import type { QueryMenuTreeProperties } from "../../../query-menu-tree/query-menu-tree";
import type { QueryFacetEllipsisCapabilities } from "./components/query-facet/components/query-facet-ellipsis/hooks/use-query-facet-ellipsis/use-query-facet-ellipsis.types";
import type { FOLDABLE_STRIPS } from "./query-strip.constants";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

// 🏷️ Types

/** A strip that folds. */
export type FoldableStrip = (typeof FOLDABLE_STRIPS)[number];

/** One facet: its button, its tree and its ellipsis. */
export interface QueryFacetModel {
  /**
   * Added to the button, such as a truncating title.
   */
  className?: string | undefined;
  /**
   * Whether picking a row of this facet's menu closes it, whatever the strip does.
   */
  closeOnPick?: boolean | undefined;
  /**
   * A sort's direction, drawn as an arrow.
   */
  direction?: SortDirection | undefined;
  /**
   * What the facet's ellipsis can do; the facet has no ellipsis when absent.
   */
  ellipsis?: QueryFacetEllipsisCapabilities | undefined;
  icon?: ReactNode;
  /**
   * Draws the symbol alone, the label naming the button for a reader.
   */
  iconOnly?: boolean | undefined;
  key: string;
  label: string;
  /**
   * Why the layout sets it; the facet draws locked, ignoring its menu.
   */
  lockedReason?: string | undefined;
  /**
   * The tree the button opens; the button is plain when absent.
   */
  menu?: QueryMenuModel | undefined;
  /**
   * What a press does, for a button that opens nothing.
   */
  onPress?: (() => void) | undefined;
  /**
   * Stays drawn while the strip is folded, and is not among its names.
   */
  pinned?: boolean | undefined;
  /**
   * Further buttons joined after the first, as a filter's operation and value.
   */
  segments?: readonly QueryFacetSegmentModel[] | undefined;
  /**
   * The full path, for the tooltip.
   */
  title?: string | undefined;
}

/** A button beside a facet's first, with the tree it opens. */
export interface QueryFacetSegmentModel {
  /**
   * Added to the button, such as a truncating title.
   */
  className?: string | undefined;
  /**
   * Whether picking a row of this button's menu closes it.
   */
  closeOnPick?: boolean | undefined;
  icon?: ReactNode;
  /**
   * Draws the symbol alone, the label naming the button for a reader.
   */
  iconOnly?: boolean | undefined;
  key: string;
  label: string;
  /**
   * The tree the button opens; the button is plain when absent.
   */
  menu?: QueryMenuModel | undefined;
  /**
   * What a press does, for a button that opens nothing.
   */
  onPress?: (() => void) | undefined;
  /**
   * What the button opens in place of a tree; a function is handed a way to close it.
   */
  panel?: ((close: () => void) => ReactNode) | ReactNode;
  /**
   * The full text, for the tooltip.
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

/** Whether a strip is folded, and how to fold and unfold it. */
export interface StripFold {
  isFolded: boolean;
  onFold: () => void;
  onUnfold: () => void;
}
