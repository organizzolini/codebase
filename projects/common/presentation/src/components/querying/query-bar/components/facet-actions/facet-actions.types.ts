import type { QueryState } from "../../query-bar.types";
import type { AttributeIndex } from "../attribute-menu/attribute-menu.types";

// 🏷️ Types

/** One comparison, or grouping step, a facet can change to. */
export interface FacetChoice {
  isHeld: boolean;
  label: string;
  /** The query with it chosen, itself when already held. */
  next: QueryState;
  value: string;
}

/** A facet's name, operator or step, and values. */
export interface FacetName {
  name: string;
  operator: string | undefined;
  values: string | undefined;
}

/** A facet or filter, by strip and list place. */
export interface FacetPlace {
  at: number;
  strip: "filter" | "group" | "sort";
}

/** A facet that works out its actions, or a Select one. */
export type FacetSource = QueryFacetSource | { strip: "select" };

/** A facet of Group, Sort or Filter, and what its actions tell. */
export interface QueryFacetSource extends FacetPlace {
  /** Whether the facet has anything open to close; offered without it. */
  canCollapse?: ((at: number) => boolean) | undefined;
  /** Whether the facet has anything to open; offered without it. */
  canExpand?: ((at: number) => boolean) | undefined;
  index: AttributeIndex;
  onChange: (query: QueryState) => void;
  /** Collapse all, shown only when given, and told the facet's place. */
  onCollapseAll?: ((at: number) => void) | undefined;
  /** Expand all, shown only when given, and told the facet's place. */
  onExpandAll?: ((at: number) => void) | undefined;
  /** Told that Only is leaving this facet alone, to move the focus. */
  onOnly?: (() => void) | undefined;
  /** Told to open the attribute menu on a filter, to join what is ticked. */
  onOr?: ((either: string, field: string) => void) | undefined;
  /** Told that Remove is taking the facet away, to move the focus. */
  onRemove?: (() => void) | undefined;
  /** With its view's own filters filled in. */
  query: QueryState;
}
