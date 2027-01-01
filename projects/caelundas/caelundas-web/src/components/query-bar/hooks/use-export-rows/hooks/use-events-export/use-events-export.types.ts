import type {
  CalendarEventRecord,
  EventPageRead,
  EventsReadQuery,
} from "../../../../../calendar-frame/events-api.types";
import type { ExportFormat } from "./hooks/use-event-files/use-event-files.types";
import type { QueryClient } from "@tanstack/react-query";

// 🏷️ Types

/** An export of several files. */
export interface EventParts {
  /** How many files there are. */
  count: number;
  /** What each file's name starts with. */
  name: string;
  onProgress: EventsExport["onProgress"];
  /** Each file's events, as they are read. */
  pages: AsyncIterable<ExportPage, void, void>;
  toFile: (events: readonly CalendarEventRecord[]) => string;
}

/** What to export, and who is told how far it is. */
export interface EventsExport {
  /** The names of the attributes a spreadsheet has columns for, the same in every file. */
  fields: readonly string[];
  format: ExportFormat;
  /** Told the files written, of how many. */
  onProgress: (done: number, total: number) => void;
  query: EventsReadQuery;
}

/** A page of events, and the zone its query's days are in. */
export interface ExportPage extends EventPageRead {
  timezone: string;
}

/** Saves a query's events to the reader's device. */
export interface UseEventsExportResult {
  /** Gives how many events it saved; with none, it saves nothing. */
  exportEvents: (
    client: QueryClient,
    request: Readonly<EventsExport>,
  ) => Promise<number>;
}
