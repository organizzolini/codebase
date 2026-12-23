// 🏷️ Types
import type {
  CalendarEvent,
  CalendarEventTag,
  CalendarInstant,
} from "@codebase/caelundas-db";
import type { PostgresqlUpdatableEntity } from "@codebase/persistence";
import type { Moment } from "moment-timezone";

/** Event row for one observer, before the database adds or generates columns. */
export type CalendarEventRow = Omit<
  CalendarEvent,
  | "endLocalDay"
  | "startLocalDay"
  | "startLocalHour"
  | keyof PostgresqlUpdatableEntity
>;

/** Upsert link from an event to a tag node. */
export type CalendarEventTagLink = Pick<
  CalendarEventTag,
  "calendarEventId" | "tagId"
>;

/** A detected event, in iCalendar terms, before its row. */
export interface DetectedCalendarEvent {
  /** Detail on it, stored as the row's `note`. */
  description: string;
  end: Moment;
  start: Moment;
  /** What happened, stored as the row's `name`. */
  summary: string;
  /** Raw tag strings, such as `aspects` and `moon`. */
  tags: string[];
}

/** An observer location and the IANA timezone derived from it. */
export interface Observer extends Coordinates {
  timezone: string;
}

/** A detected event as it is stored, a span infinite where the ephemeris limits cut it off. */
export interface StoredCalendarEvent extends Omit<
  DetectedCalendarEvent,
  "end" | "start"
> {
  end: CalendarInstant;
  start: CalendarInstant;
}

/** How an upsert behaves. */
export interface UpsertOptions {
  /** Whether to refresh the tag trees after the write; true by default. */
  refreshTagTrees?: boolean;
}

/**
 * `RETURNING` row: database id, and name, start and end.
 */
export interface WrittenCalendarEvent {
  end: CalendarInstant | Date;
  id: string;
  name: string;
  start: CalendarInstant | Date;
}

/** An observer location in decimal degrees. */
interface Coordinates {
  latitude: number;
  longitude: number;
}
