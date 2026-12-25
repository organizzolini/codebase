// 🏷️ Types
import type {
  CalendarEdge,
  CalendarEvent,
  CalendarEventAttribute,
} from "@codebase/caelundas-db";
import type { PostgresqlUpdatableEntity } from "@codebase/persistence";
import type { Moment } from "moment-timezone";

/** Upsert link from an event to an attribute node. */
export type CalendarEventAttributeLink = Pick<
  CalendarEventAttribute,
  "attributeId" | "calendarEventId"
>;

/** Event row for one observer, before the database adds or generates columns. */
export type CalendarEventRow = Omit<
  CalendarEvent,
  | "endLocalDay"
  | "startLocalDay"
  | "startLocalHour"
  | keyof PostgresqlUpdatableEntity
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
  end: CalendarEdge;
  start: CalendarEdge;
}

/** How an upsert behaves. */
export interface UpsertOptions {
  /** Whether to refresh the attribute trees after the write; true by default. */
  refreshAttributeTrees?: boolean;
}

/**
 * `RETURNING` row: database id, and name, start and end.
 */
export interface WrittenCalendarEvent {
  end: CalendarEdge | Date;
  id: string;
  name: string;
  start: CalendarEdge | Date;
}

/** An observer location in decimal degrees. */
interface Coordinates {
  latitude: number;
  longitude: number;
}
