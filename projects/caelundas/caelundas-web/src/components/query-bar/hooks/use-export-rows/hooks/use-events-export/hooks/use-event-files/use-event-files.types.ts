import type {
  CalendarEventRecord,
  DateSpan,
} from "../../../../../../../calendar-frame/events-api.types";

// 🏷️ Types

/** An event's values under the name of each attribute it holds. */
export type AttributeNames = Record<string, string[]>;

/** What a file holds besides its events. */
export interface EventFileOptions {
  /** When the export was made. */
  createdAt: Date;
  /** The names of the attributes a spreadsheet has columns for. */
  fields: readonly string[];
  format: ExportFormat;
  /** The days exported, whose edges stand for an open one in a calendar. */
  span: DateSpan;
}

/** The files an export writes, by their extension. */
export type ExportFormat = "csv" | "ics" | "json";

/** Writes events as the text of a file. */
export interface UseEventFilesResult {
  toEventFile: (
    events: readonly CalendarEventRecord[],
    options: Readonly<EventFileOptions>,
  ) => string;
}
