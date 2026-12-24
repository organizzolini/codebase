import type {
  FacetFieldsFragment,
  SortLevelInput,
} from "../../../../../../graphql/generated/operations";
import type { UseEventGroupTagsResult } from "../../../../../calendar-page/components/index-calendar/components/event-menu/hooks/use-event-group-tags/use-event-group-tags.types";
import type { MetricCatalog } from "../../../../../layouts/components/layout-database-metrics/layout-database-metrics.types";
import type { EventGroupField } from "../../../use-group-query/event-groups.types";
import type { CalendarSearch } from "../../../use-layout-parameters/hooks/use-layout-query/calendar-search.types";
import type { LayoutName } from "../../../use-layout-parameters/layout-names.types";
import type {
  CascaderNode,
  QueryAttribute,
  QueryCatalog,
  QueryCatalogOption,
  QueryState,
} from "@codebase/presentation";

// 🏷️ Types

/** What the catalog is built from. */
export interface CalendarCatalogSources {
  /** Whether the grouping leaves a period before to compare with. */
  comparable?: boolean | undefined;
  /** Every tag root with all its tags, offered or not. */
  fields: readonly EventGroupField[];
  /** What Group offers, as attributes. */
  groups: readonly QueryAttribute[];
  /** The sort keys offered; every one when absent. */
  keys?: readonly string[] | undefined;
  layout: LayoutName;
  metricCatalog: Readonly<MetricCatalog>;
  /** The table's tag roots and tags that can be selected; none elsewhere. */
  selectable: readonly QueryCatalogOption[];
  /** What is selected: a metric layout's metrics, or the table's columns and tags. */
  selected?: readonly string[] | undefined;
  /** The link's sort, whose fields are listed even where not offered. */
  sorting?: readonly SortLevelInput[] | undefined;
  /** The Sort menu's tree, the tag roots beneath the first. */
  tags: readonly CascaderNode[];
}

/** What names a level. */
export interface DescribeLevelSources {
  fields: readonly EventGroupField[];
  /** The default's levels, which draw as one named Tags. */
  standing: readonly (readonly string[])[];
  summarizeTags: UseEventGroupTagsResult["summarizeTags"];
}

/** A level's name, icon and path. */
export type LevelLook = ReturnType<NonNullable<QueryCatalog["describeLevel"]>>;

/** One field's share of a level's name. */
export interface LevelPart {
  icon: EventGroupField["icon"];
  name: string;
  path: string;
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
  /** What the Filter strip offers. */
  filterCatalog: QueryCatalog;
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
export type ViewSearch = Pick<CalendarSearch, "filter" | "group" | "sort">;
