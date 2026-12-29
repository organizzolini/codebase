import type { AttributeFieldsFragment } from "../../../../graphql/generated/operations";
import type { FacetFieldsFragment } from "../../../calendar-frame/events-api.types";
import type { CalendarSearch } from "../use-layout-parameters/hooks/use-layout-query/calendar-search.types";
import type { LayoutName } from "../use-layout-parameters/layout-names.types";
import type { QueryFacetModel, QueryState } from "@codebase/presentation";

// 🏷️ Types

/** The router's links, the one drawn last. */
export interface LinkRouter {
  readonly state: {
    readonly matches: readonly { readonly search: CalendarSearch }[];
  };
}

/** The data and layout the link is read against. */
export interface UseCalendarQueryProperties {
  /** The attributes query's rows. */
  attributes: readonly AttributeFieldsFragment[];
  facets: readonly FacetFieldsFragment[];
  /** The layout drawn, which may lag the link's. */
  layout: LayoutName;
}

/**
 * The link's query as the shared strips hold it, and its writer.
 */
export interface UseCalendarQueryResult {
  /** The table's columns in the link's order; none for the defaults. */
  columns: readonly string[] | undefined;
  /** Writes a change to the link, keeping days unless given. */
  onChange: (
    next: QueryState,
    edit?: Readonly<{ dates: null | readonly [string, string] }>,
  ) => void;
  /** Writes the table's columns, as its heads order them. */
  onColumnsChange: (columns: readonly string[]) => void;
  /** Writes the table's page and page size. */
  onPageChange: (pagination: NonNullable<QueryState["pagination"]>) => void;
  /** The table's page and page size the link holds. */
  pagination: NonNullable<QueryState["pagination"]>;
  /** The Display strip's symbols facet. */
  symbolsFacet: QueryFacetModel;
  /** The address a state would write over the link as it is now. */
  toHref: (next: QueryState) => string;
  /** What the link holds now. */
  value: QueryState;
}
