import type { AttributeIndex } from "../../../attributes/attributes.types";
import type { DateRange } from "../../../filtering/filtering.types";
import type {
  CatalogMetric,
  MetricCatalog,
} from "../../../metrics/modules/measures/measures.types";
import type { EventGroupLevel } from "../grouping/grouping.types";
import type { Page } from "../pagination/pagination.types";
import type { SortLevel } from "../sorting/sorting.types";
import type {
  AnalyticalSort,
  QuerySqlBinder,
  QuerySqlNode,
} from "@codebase/persistence";

// 🏷️ Types

/** A statement's SQL and order, before its parameters are gathered. */
export type EventsClauses = Pick<EventsStatement, "sort" | "sql">;

/** The events a read matches, as a SQL relation. */
export interface EventsMatch {
  /** The values the SQL's placeholders name; later clauses bind theirs too. */
  binder: QuerySqlBinder;
  /** Whether a date or a filter narrows it from every event. */
  narrowed: boolean;
  sql: string;
}

/** A read of the calendar's events, checked: what one statement compiles from. */
export interface EventsQuery {
  /** The attributes whose distinct values each group counts. */
  attributes: readonly string[];
  catalog: MetricCatalog;
  /** Columns each group counts the distinct values of. */
  columns: readonly string[];
  dates: DateRange | null;
  filter: null | QuerySqlNode;
  /** The levels grouped by; with none, the events or their whole set. */
  grouping: readonly EventGroupLevel[];
  index: AttributeIndex;
  /** The metrics each group is measured by, beside the sort's. */
  metrics: readonly CatalogMetric[];
  /** The page of groups or events. */
  page: Page;
  /** The order of the groups, or of the events. */
  sort: readonly SortLevel[];
  /** The dates the measured span reads; none measures the matched days. */
  spanDates: DateRange | null;
  /** The zone days and instants are read in. */
  zone: string;
}

/** A row of a statement, by column name. */
export type EventsRow = Readonly<Record<string, null | number | string>>;

/** One statement answering a read, with its parameters. */
export interface EventsStatement {
  parameters: unknown[];
  /** Its final order, ending unique in the result. */
  sort: AnalyticalSort;
  sql: string;
}

/** What the clauses of one statement compile with. */
export interface EventsStatementContext {
  binder: QuerySqlBinder;
  /** The attribute links of the filtered events, as a relation. */
  links: string;
  /** The join giving the sort attributes' columns, over `alias`, or nothing. */
  placed: (alias: string) => string;
  /** Each sort attribute's column of an event's least place under it. */
  places: ReadonlyMap<string, string>;
}

/** What a statement of groups compiles with. */
export interface GroupsContext extends EventsStatementContext {
  /** The read's zone as SQL. */
  zone: string;
}

/** What a read's span adds to `grouping`: nothing when none reads it. */
export interface SpannedClauses {
  columns: readonly string[];
  join: string;
  /** The span's length, as SQL. */
  length: string;
}
