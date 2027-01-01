import type { ExportFormat } from "./use-event-files.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** The media type of each format. */
export const EXPORT_TYPES: Readonly<Record<ExportFormat, string>> = {
  csv: "text/csv;charset=utf-8",
  ics: "text/calendar;charset=utf-8",
  json: "application/json",
};

/** What ends each line of an ICS or CSV file. */
export const LINE_END = "\r\n";

/** The most bytes of a line in an ICS file, its end left out. */
export const MAXIMUM_LINE_BYTES = 75;

/** Tells Excel that the text is UTF-8, without which it garbles the symbols. */
export const BYTE_ORDER_MARK = "\uFEFF";

/** The spreadsheet's columns before the attributes'. */
export const EVENT_HEADINGS = [
  "Name",
  "Start (UTC)",
  "End (UTC)",
  "Duration (minutes)",
  "Note",
] as const;

/** What an ICS file says before its events. */
export const CALENDAR_HEADER = [
  "BEGIN:VCALENDAR",
  "VERSION:2.0",
  "PRODID:-//Caelundas//Events//EN",
  "CALSCALE:GREGORIAN",
  "METHOD:PUBLISH",
  "X-WR-CALNAME:Caelundas",
] as const;

/** What an event says whose start or end is beyond the data. */
export const OPEN_EDGE_NOTES = {
  end: "Ends after the last date Caelundas covers.",
  start: "Starts before the first date Caelundas covers.",
} as const;
