import type {
  FacetFieldsFragment,
  SortLevelInput,
} from "../../../../../../graphql/generated/operations";
import type { MetricCatalog } from "../../../../../layouts/components/layout-database-metrics/layout-database-metrics.types";
import type { EventGroupField } from "../../../../components/group-strip/hooks/use-group-query/event-groups.types";
import type { LayoutName } from "../../../../components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.types";
import type {
  CascaderNode,
  QueryCatalog,
  QueryState,
} from "@codebase/presentation";

// 🏷️ Types

/** What the catalog is built from. */
export interface CalendarCatalogSources {
  /** Whether the grouping leaves a period before to compare with. */
  comparable?: boolean | undefined;
  /** Every tag root with all its tags, offered or not. */
  fields: readonly EventGroupField[];
  /** The sort keys offered; every one when absent. */
  keys?: readonly string[] | undefined;
  layout: LayoutName;
  metricCatalog: Readonly<MetricCatalog>;
  /** The metrics a metric layout measures. */
  metrics?: readonly string[] | undefined;
  /** The table's tag tree of what can be selected. */
  selectTags: readonly CascaderNode[];
  /** The link's sort, whose fields are listed even where not offered. */
  sorting?: readonly SortLevelInput[] | undefined;
  /** The facet tree's rows, the tag roots beneath the first. */
  tags: readonly CascaderNode[];
}

/** What the catalog hook takes. */
export interface UseCalendarCatalogProperties {
  facets: readonly FacetFieldsFragment[];
  layout: LayoutName;
  /** What is selected, which narrows the table's sorts. */
  selecting?: QueryState["selecting"];
  /** The link's sort. */
  sorting?: readonly SortLevelInput[] | undefined;
}

/** The catalog of the layout. */
export interface UseCalendarCatalogResult {
  /** What the shared strips offer. */
  catalog: QueryCatalog;
}
