import type { AttributeFieldsFragment } from "../../../../graphql/generated/operations";
import type { ValuedAttribute } from "../../../calendar-frame/events-api.types";
import type { UseLayoutNamesResult } from "../../../layouts-skeleton/hooks/use-index-parts/hooks/use-layout-names/use-layout-names.types";
import type { CalendarSearch } from "../use-layout-parameters/hooks/use-layout-query/calendar-search.types";
import type { LayoutName } from "../use-layout-parameters/layout-names.types";
import type { QueryFacetModel, QueryState } from "@codebase/presentation";

// 🏷️ Types

/** The data and layout the link is read against. */
export interface UseCalendarQueryProperties {
  /** The attributes query's rows. */
  attributes: readonly AttributeFieldsFragment[];
  /**
   * Whether the attributes and metrics are still to be read.
   */
  isUnread?: boolean | undefined;
  /** The layout drawn, which may lag the link's. */
  layout: LayoutName;
  valuedAttributes: readonly ValuedAttribute[];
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
  /** The layout that a state's `layout` names. */
  readLayoutOption: UseLayoutNamesResult["readLayoutOption"];
  /** The Settings strip's symbols facet. */
  symbolsFacet: QueryFacetModel;
  /** The link a state would write over the previous one. */
  toSearch: (next: QueryState, previous: CalendarSearch) => CalendarSearch;
  /** What the link holds now. */
  value: QueryState;
}
