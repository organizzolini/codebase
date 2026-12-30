import type { AttributeFieldsFragment } from "../../../../../../graphql/generated/operations";
import type { MetricCatalog } from "../../../../../layouts/components/layout-database-metrics/layout-database-metrics.types";
import type { EventGroupField } from "../../../use-group-query/event-groups.types";
import type { CalendarSearch } from "../../../use-layout-parameters/hooks/use-layout-query/calendar-search.types";
import type { LayoutName } from "../../../use-layout-parameters/layout-names.types";
import type { ViewLink } from "../use-calendar-catalog/use-calendar-catalog.types";
import type { QueryState } from "@codebase/presentation";

// 🏷️ Types

/** What a link is read against. */
export interface QueryLinkContext {
  /** The attributes query's rows. */
  attributes: readonly AttributeFieldsFragment[];
  fields: readonly EventGroupField[];
  layout: LayoutName;
  metricCatalog: Readonly<MetricCatalog>;
  /** The preset views the data has something for. */
  views: readonly ViewLink[];
}

/**
 * What the query link gives.
 */
export interface UseQueryLinkResult {
  /** The shared strips' state of a link. */
  toCalendarQuery: (
    search: Readonly<CalendarSearch>,
    context: Readonly<QueryLinkContext>,
  ) => QueryState;
  /** The link showing these columns. */
  toColumnsSearch: (
    previous: Readonly<CalendarSearch>,
    columns: readonly string[],
    catalog: Readonly<MetricCatalog>,
  ) => CalendarSearch;
  /** The link of a state over the previous one. */
  toQueryString: (
    state: Readonly<QueryState>,
    context: Readonly<
      QueryLinkContext & {
        /** New days for the filter, `null` for none; absent keeps the link's. */
        dates?: null | readonly [string, string] | undefined;
        previous: CalendarSearch;
      }
    >,
  ) => CalendarSearch;
}
