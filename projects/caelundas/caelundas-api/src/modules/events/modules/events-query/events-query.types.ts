import type { AttributeIndex } from "../../../attributes/attributes.types";
import type { DateRange } from "../../../filtering/filtering.types";
import type { EventsBinder } from "../../../filtering/modules/events-binder/events-binder.entities";
import type {
  CatalogMeasure,
  CatalogMetric,
  MetricCatalog,
} from "../../../metrics/modules/measures/measures.types";
import type { EventGroupFacet } from "../grouping/grouping.types";
import type { Page } from "../pagination/pagination.types";
import type { SortFacet } from "../sorting/sorting.types";
import type {
  AnalyticalSort,
  QuerySqlHeading,
  QuerySqlNode,
} from "@codebase/persistence";

// 🏷️ Types

/** A statement's SQL and order, before its parameters are gathered. */
export type EventsClauses = Pick<EventsStatement, "sort" | "sql">;

/** What narrows the events a statement reads; no paths opens none. */
export type EventsNarrowing = Partial<Pick<EventsQuery, "paths">> &
  Pick<EventsQuery, "filter" | "index">;

/** A read of the calendar's events, checked: what one statement compiles from. */
export interface EventsQuery {
  /** The attributes whose distinct values each group counts. */
  attributes: readonly string[];
  catalog: MetricCatalog;
  /** Columns each group counts the distinct values of. */
  columns: readonly string[];
  dates: DateRange | null;
  filter: null | QuerySqlNode;
  /** The facets grouped by; with none, the events or their whole set. */
  grouping: readonly EventGroupFacet[];
  index: AttributeIndex;
  /** The metrics each group is measured by, beside the sort's. */
  metrics: readonly CatalogMetric[];
  /** The page of groups or events, the same of each path. */
  page: Page;
  /** Each opened path's headings; one with none reads every event. */
  paths: readonly (readonly QuerySqlHeading[])[];
  /** The order of the groups, or of the events. */
  sort: readonly SortFacet[];
  /** The dates the measured span reads; none measures the matched days. */
  spanDates: DateRange | null;
  /** The zone days and instants are read in. */
  zone: string;
}

/** A row of a statement, by column name, with its path's place. */
export type EventsRow = Readonly<
  Record<string, null | number | string> & { path: number }
>;

/** One statement answering a read, with its parameters. */
export interface EventsStatement {
  parameters: unknown[];
  /** Its final order, ending unique in the result. */
  sort: AnalyticalSort;
  sql: string;
}

/** What the clauses of a statement of groups compile with. */
export interface GroupsContext {
  binder: EventsBinder;
  /** What the metrics are computed from. */
  measures: readonly CatalogMeasure[];
  /** The metrics each group reads: the query's, and any only sorted by. */
  metrics: readonly CatalogMetric[];
  /** Each sort attribute's column of an event's least place under it. */
  places: ReadonlyMap<string, string>;
  /** The read's zone as SQL. */
  zone: string;
}

/** What a read's span adds to `grouping`: nothing when none reads it. */
export interface SpannedClauses {
  columns: readonly string[];
  join: string;
  /** The span's length, as SQL, which only a set of no event reads. */
  length: string;
}
