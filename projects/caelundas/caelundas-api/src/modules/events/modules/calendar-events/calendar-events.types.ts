import type {
  DateRange,
  EventFilterGroup,
} from "../../../filtering/filtering.types";
import type {
  CatalogMetric,
  MeasuredSpan,
  MetricCatalog,
} from "../../../metrics/modules/measures/measures.types";
import type { TagIndex } from "../../../tags/tags.types";
import type { MatchedEvents } from "../../events.types";
import type { EventGroupLevel } from "../grouping/grouping.types";
import type { Page } from "../pagination/pagination.types";
import type { EventSelection } from "../selection/selection.types";
import type { SortDirection, SortLevel } from "../sorting/sorting.types";
import type {
  CalendarEventsArguments,
  CalendarEventsResultEntity,
} from "./calendar-events.entities";
import type { GraphQLData } from "@codebase/interface";

// 🏷️ Types

/** Answer returned by CalendarEventsService.read. */
export type CalendarEventsAnswer = GraphQLData<CalendarEventsResultEntity>;

/** Input accepted by CalendarEventsService.read. */
export type CalendarEventsInput = GraphQLData<CalendarEventsArguments>;

/** One validated sort level for grouped calendarEvents queries. */
export type CalendarSortLevel =
  | {
      direction: SortDirection;
      kind: "catalog-metric";
      metric: CatalogMetric;
    }
  | {
      kind: "standard";
      level: SortLevel;
    };

/** What one statement measures: the matched events, grouped or whole. */
export interface MeasureContext {
  catalog: MetricCatalog;
  columns: readonly string[];
  /** The `during_day` relation counting each group's days; none counts none. */
  days: null | { parameters: readonly unknown[]; sql: string };
  index: TagIndex;
  /** Whether During keys are measured over their own periods. */
  isSpanned: boolean;
  matched: MatchedEvents;
  metrics: readonly CatalogMetric[];
  /** For each tag a sort reads, each tag's place under it. */
  places: ReadonlyMap<string, readonly (readonly [string, number])[]>;
  /** The grouping's `event_id`, `group_key` relation; none measures the whole. */
  relation: null | string;
  sortMetrics: readonly CatalogMetric[];
  spanInfo: ResolvedSpan;
  tags: readonly string[];
  timezone: string;
}

/** A row of a measure statement, by column name. */
export type MeasureRow = Readonly<Record<string, null | number | string>>;

/** All validated calendarEvents inputs ready for execution. */
export interface ParsedCalendarEventsInput {
  dates: DateRange | null;
  filter: EventFilterGroup | null;
  firstLevel: readonly EventGroupLevel[];
  grouped: boolean;
  overlapDates: DateRange | null;
  page: Page;
  selection: ParsedSelection;
  sort: ParsedCalendarSort;
}

/** Validated sort split for events, first-level groups, and sort metrics. */
export interface ParsedCalendarSort {
  eventLevels: readonly SortLevel[];
  groupLevels: readonly CalendarSortLevel[];
  sortMetrics: readonly CatalogMetric[];
}

/** Validated selection split into columns, tags, metrics, days and event shaping. */
export interface ParsedSelection {
  columns: readonly string[];
  /** Whether each group's events are counted per day. */
  days: boolean;
  eventSelection: EventSelection;
  metrics: readonly CatalogMetric[];
  tags: readonly string[];
}

/** Span resolved for a query and whether a date filter bounds it. */
export interface ResolvedSpan {
  clipped: boolean;
  span: MeasuredSpan;
}
