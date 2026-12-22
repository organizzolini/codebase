import type {
  DateRange,
  EventFilterGroup,
} from "../../../filtering/filtering.types";
import type {
  CatalogMeasure,
  MetricCatalog,
} from "../../../metrics/modules/measures/measures.types";
import type { TagIndex } from "../../../tags/tags.types";
import type { DaySpan } from "../calendar-events/calendar-events.types";
import type { EventGroupLevel } from "../grouping/grouping.types";
import type { Page } from "../pagination/pagination.types";
import type {
  GroupSortLevel,
  SortLevel,
  TagRanks,
} from "../sorting/sorting.types";

// 🏷️ Types

/** The events a read matches, as a SQL relation. */
export interface EventsMatch {
  /** Whether a date or a filter narrows it from every event. */
  narrowed: boolean;
  sql: string;
}

/** A calendar events read, checked: what its one statement compiles from. */
export interface EventsQuery {
  catalog: MetricCatalog;
  /** Columns each group counts the distinct values of. */
  columns: readonly string[];
  dates: DateRange | null;
  filter: EventFilterGroup | null;
  /** The level the events are grouped by; none pages the events. */
  group: EventsQueryGroup | null;
  /** The order of the groups. */
  groupSort: readonly GroupSortLevel[];
  index: TagIndex;
  measures: readonly CatalogMeasure[];
  /** The page of the groups, or of the events. */
  page: Page;
  ranks: TagRanks;
  sort: readonly SortLevel[];
  /** The dates the measured span reads; none measures the matched days. */
  spanDates: DateRange | null;
  /** The day spans each group counts the events running through. */
  spans: readonly DaySpan[];
  /** The tags each group counts the paths beneath. */
  tags: readonly string[];
  /** Whether the zone is the first event's or the dataset's most common. */
  zone: "first" | "primary";
}

/** How a read groups its events. */
export interface EventsQueryGroup {
  /** Whether each group's events are counted per day. */
  days: boolean;
  /** Whether During keys are measured over their own periods. */
  isSpanned: boolean;
  level: EventGroupLevel;
}

/** A row of the statement, by column name. */
export type EventsRow = Readonly<Record<string, null | number | string>>;

/** The select of one kind of row, each value by its column. */
export interface EventsRowSelect {
  from: string;
  values: Readonly<Record<string, string>>;
}

/** One statement answering a read, with its parameters. */
export interface EventsStatement {
  /** The column of each measured value in a `group` row. */
  columns: ReadonlyMap<string, string>;
  parameters: unknown[];
  sql: string;
}
