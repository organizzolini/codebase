import type { FacetOperatorProperties } from "../query-bar/components/facet-actions/components/facet-operator/facet-operator";
import type { FacetSource } from "../query-bar/components/facet-actions/facet-actions.types";
import type { QueryMenuTreeProperties } from "../query-menu-tree/query-menu-tree";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

// 🏷️ Types

/** One facet: its button and joined buttons. */
export interface QueryFacetModel extends QueryFacetSegmentModel {
  /**
   * Opens the facet's actions from its name. Select's come from `options`, and
   * its `menu` is what Replace opens.
   */
  actions?: FacetSource | undefined;
  /** The word drawn between this facet and the one before. */
  join?: QueryJoinWord | undefined;
  /**
   * Why the facet cannot change; it draws locked, without menus or segments.
   */
  lockedReason?: string | undefined;
  /** What Select's actions do. */
  options?: QueryFacetOptions | undefined;
  /**
   * A sort's order, drawn as an arrow.
   */
  order?: QuerySortOrder | undefined;
  segments?: readonly QueryFacetSegmentModel[] | undefined;
}

/** What a Select facet's actions can do. */
export interface QueryFacetOptions {
  onMoveLeft?: (() => void) | undefined;
  onMoveRight?: (() => void) | undefined;
  onOnly?: (() => void) | undefined;
  onRemove?: (() => void) | undefined;
}

/** A button beside a facet's first, with what it may open. */
export interface QueryFacetSegmentModel {
  /**
   * Whether picking a row closes the menu; single picks do by default.
   */
  closeOnPick?: boolean | undefined;
  /** A press does nothing, as assistive technology is told. */
  disabled?: boolean | undefined;
  /**
   * Drawn before the label.
   */
  icon?: ReactNode;
  /**
   * Draws the icon alone, the label naming the button.
   */
  iconOnly?: boolean | undefined;
  /** Whether the panel is open, for a caller that opens it itself. */
  isOpen?: boolean | undefined;
  key: string;
  label: string;
  /**
   * The tree the button opens.
   */
  menu?: QueryMenuModel | undefined;
  /**
   * Called as the menu or panel opens, such as to load it.
   */
  onOpen?: (() => void) | undefined;
  /** Told as a panel given `isOpen` should open or close. */
  onOpenChange?: ((isOpen: boolean) => void) | undefined;
  /**
   * What a press does, for a button that opens nothing.
   */
  onPress?: (() => void) | undefined;
  /** Opens a filter's operators, or a group level's steps, from the button. */
  operator?: Omit<FacetOperatorProperties, "trigger"> | undefined;
  /**
   * What the button opens in place of a menu; it may close itself.
   */
  panel?: ((close: () => void) => ReactNode) | undefined;
  /**
   * The full text, for the tooltip and a screen reader.
   */
  title?: string | undefined;
}

/** How a filter joins the one before it; every "or" applies before an "and". */
export type QueryJoinWord = "and" | "or";

/** A tree's props, minus how it is drawn. */
export type QueryMenuModel = Omit<QueryMenuTreeProperties, "className">;

/** How a strip's menus search and open; a menu's own settings win. */
export type QueryMenuOptions = Pick<
  QueryMenuTreeProperties,
  "noteBranches" | "pickOnEnter" | "placeholder" | "revealPicks"
>;

/** Which way a sort level orders, named as the GraphQL enum is. */
export type QuerySortOrder = "ASCENDING" | "DESCENDING";

/** Facets a caller draws around a strip's own. */
export interface QueryStripAdditions {
  after?: readonly QueryFacetModel[] | undefined;
  before?: readonly QueryFacetModel[] | undefined;
}

/** What a strip's component gives, which the view only renders. */
export interface QueryStripModel {
  /**
   * Whether picking a row closes the opener's menu, as a single pick does.
   */
  closeOnPick?: boolean;
  /**
   * Drawn after the facets, such as a pager.
   */
  extra?: ReactNode;
  facets: readonly QueryFacetModel[];
  /**
   * The opener's tooltip.
   */
  hint?: string | undefined;
  /**
   * Drawn before the title; none when null.
   */
  icon: LucideIcon | null;
  menu?: QueryMenuModel | undefined;
  /**
   * What the opener opens in place of a menu.
   */
  panel?: ((close: () => void) => ReactNode) | undefined;
  title: string;
}

/** Draws a strip's menu in place of the strip. */
export type RenderStripInPlace = (content: {
  menu: QueryMenuModel | undefined;
  title: string;
}) => ReactNode;
