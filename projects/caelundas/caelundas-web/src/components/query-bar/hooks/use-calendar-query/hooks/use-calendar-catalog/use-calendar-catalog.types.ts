import type {
  AttributeFieldsFragment,
  SortingFacetInput,
} from "../../../../../../graphql/generated/operations";
import type { ValuedAttribute } from "../../../../../calendar-frame/events-api.types";
import type { MetricCatalog } from "../../../../../layouts/components/layout-database-metrics/layout-database-metrics.types";
import type { CalendarSearch } from "../../../use-layout-parameters/hooks/use-layout-query/calendar-search.types";
import type { LayoutName } from "../../../use-layout-parameters/layout-names.types";
import type {
  Attribute,
  QueryCatalog,
  QueryCatalogOption,
  QueryState,
} from "@codebase/presentation";

// 🏷️ Types

/** What the catalog is built from. */
export interface CalendarCatalogSources {
  /** The attributes as the layout offers them. */
  attributes: readonly Attribute[];
  /** Whether the grouping leaves a period before to compare with. */
  comparable?: boolean | undefined;
  layout: LayoutName;
  metricCatalog: Readonly<MetricCatalog>;
  /** A metric layout's metrics. */
  selected?: readonly string[] | undefined;
  /** The link's sort, whose keys are listed even where not offered. */
  sorting?: readonly SortingFacetInput[] | undefined;
  /** The facets grouped by while the link names none. */
  standing?: readonly string[] | undefined;
  views: readonly QueryCatalogOption[];
}

/** What a layout offers of the attributes turns on. */
export interface LayoutContext {
  /** The table's columns; its defaults when absent. */
  columns?: readonly string[] | undefined;
  /** The month when absent. */
  layout?: LayoutName | undefined;
}

/** What the catalog hook takes. */
export interface UseCalendarCatalogProperties {
  attributes: readonly AttributeFieldsFragment[];
  /** The grouping as drawn, its roots not written out. */
  grouping?: QueryState["grouping"];
  /**
   * Whether the attributes and metrics are still to be read.
   */
  isUnread?: boolean | undefined;
  layout: LayoutName;
  /** What is selected, which narrows the table's sorts. */
  selecting?: QueryState["selecting"];
  /** The link's sort. */
  sorting?: readonly SortingFacetInput[] | undefined;
  valuedAttributes: readonly ValuedAttribute[];
}

/** The catalog of the layout. */
export interface UseCalendarCatalogResult {
  /** What the shared strips offer. */
  catalog: QueryCatalog;
}

/** A preset view: its name, note and icon, and what it writes. */
export interface ViewLink {
  description: string;
  icon: string;
  id: string;
  name: string;
  search: ViewSearch;
}

/** What a view writes: its filter, grouping and sort. */
export type ViewSearch = Pick<
  CalendarSearch,
  "filtering" | "grouping" | "sorting"
>;
