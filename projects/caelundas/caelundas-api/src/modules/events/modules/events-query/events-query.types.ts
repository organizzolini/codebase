import type {
  DateRange,
  EventFilterGroup,
} from "../../../filtering/filtering.types";
import type {
  CatalogMetric,
  MetricCatalog,
} from "../../../metrics/modules/measures/measures.types";
import type { TagIndex } from "../../../tags/tags.types";
import type { DaySpan } from "../calendar-events/calendar-events.types";
import type { EventGroupLevel } from "../grouping/grouping.types";
import type { Page } from "../pagination/pagination.types";
import type { SortLevel, TagRanks } from "../sorting/sorting.types";

// 🏷️ Types

/** The events a read matches, as a SQL relation. */
export interface EventsMatch {
  /** Whether a date or a filter narrows it from every event. */
  narrowed: boolean;
  sql: string;
}

/** A read of the calendar's events, checked: what one statement compiles from. */
export interface EventsQuery {
  catalog: MetricCatalog;
  /** Columns each group counts the distinct values of. */
  columns: readonly string[];
  dates: DateRange | null;
  filter: EventFilterGroup | null;
  /** The levels grouped by; with none, the events or their whole set. */
  grouping: readonly EventGroupLevel[];
  index: TagIndex;
  /** The metrics each group is measured by, beside the sort's. */
  metrics: readonly CatalogMetric[];
  /** The page of groups or events; none measures every group. */
  page: null | Page;
  ranks: TagRanks;
  /** The order of the groups, or of the events. */
  sort: readonly SortLevel[];
  /** The dates the measured span reads; none measures the matched days. */
  spanDates: DateRange | null;
  /** The tags each group counts the paths beneath. */
  tags: readonly string[];
  /** Only the events running through these days are grouped. */
  through: DaySpan | null;
  /** The zone days and instants are read in. */
  zone: string;
}

/** A row of a statement, by column name. */
export type EventsRow = Readonly<Record<string, null | number | string>>;

/** One statement answering a read, with its parameters. */
export interface EventsStatement {
  parameters: unknown[];
  sql: string;
}

/** What the clauses of one statement compile with. */
export interface EventsStatementContext {
  /** The tag links of the filtered events, as a relation. */
  links: string;
  parameters: unknown[];
  /** The join giving the sort tags' columns, over `alias`, or nothing. */
  placed: (alias: string) => string;
  /** Each sort tag's column of an event's least place under it. */
  places: ReadonlyMap<string, string>;
}

/** What a statement of groups compiles with. */
export interface GroupsContext extends EventsStatementContext {
  /** The read's zone as SQL, bound where first read. */
  zone: () => string;
}

/** What a read's span adds to `grouping`: nothing when none reads it. */
export interface SpannedClauses {
  columns: readonly string[];
  /** The relation bounding During periods. */
  days: string;
  join: string;
  /** The span's length, as SQL. */
  length: string;
}
