import { OPEN_EDGE_TIMES } from "../../../../../../../calendar-frame/events-api.constants";

import {
  BYTE_ORDER_MARK,
  CALENDAR_HEADER,
  EVENT_HEADINGS,
  LINE_END,
  MAXIMUM_LINE_BYTES,
  OPEN_EDGE_NOTES,
} from "./use-event-files.constants";

import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";
import type {
  AttributeNames,
  EventFileOptions,
  UseEventFilesResult,
} from "./use-event-files.types";

// 🧩 Hook

/**
 * Writes events as an ICS, CSV or JSON file.
 */
export function useEventFiles(): UseEventFilesResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { toEventFile };
}

// 🔏 Private Functions

/** Breaks a line at 75 bytes, never inside a character, as calendars read it. */
function foldLine(line: string): string {
  const encoder = new TextEncoder();
  let folded = "";
  let size = 0;

  for (const character of line) {
    const { length } = encoder.encode(character);

    if (size + length > MAXIMUM_LINE_BYTES) {
      folded += `${LINE_END} `;
      // The space that continues a line counts toward it.
      size = 1;
    }

    folded += character;
    size += length;
  }

  return folded;
}

/** An event's values, by the name of their attribute. */
function readAttributeNames({
  attributes,
}: CalendarEventRecord): AttributeNames {
  const held: AttributeNames = {};

  for (const { names } of attributes) {
    const [field, value] = names;

    // An attribute's own row names no value.
    if (field === undefined || value === undefined) continue;

    (held[field] ??= []).push(value);
  }

  return held;
}

/** The events as an iCalendar file (RFC 5545), which leaves their reader free. */
function toCalendarFile(
  events: readonly CalendarEventRecord[],
  { createdAt, span }: Readonly<EventFileOptions>,
): string {
  const lines: string[] = [...CALENDAR_HEADER];

  for (const event of events) {
    const start = toKnownDate(event.start);
    const end = toKnownDate(event.end);
    const startTime = toCalendarTime(start ?? span.start);
    const endTime = toCalendarTime(end ?? span.end);
    const description = [
      event.note,
      ...(start === null ? [OPEN_EDGE_NOTES.start] : []),
      ...(end === null ? [OPEN_EDGE_NOTES.end] : []),
    ].join("\n");
    const names = new Set(Object.values(readAttributeNames(event)).flat());
    const categories = [...names].map((name) => toCalendarText(name));

    lines.push(
      "BEGIN:VEVENT",
      `UID:${event.id}@caelundas.organizzolini.net`,
      `DTSTAMP:${toCalendarTime(createdAt)}`,
      `DTSTART:${startTime}`,
      // An end must be after its start, so an instant has none.
      ...(startTime === endTime ? [] : [`DTEND:${endTime}`]),
      `SUMMARY:${toCalendarText(event.name)}`,
      `DESCRIPTION:${toCalendarText(description)}`,
      ...(categories.length > 0 ? [`CATEGORIES:${categories.join(",")}`] : []),
      "TRANSP:TRANSPARENT",
      "END:VEVENT",
    );
  }

  lines.push("END:VCALENDAR", "");

  return lines.map((line) => foldLine(line)).join(LINE_END);
}

/** Text with the characters an ICS file reads as its own escaped. */
function toCalendarText(text: string): string {
  return text
    .replaceAll(/[\\;,]/gu, String.raw`\$&`)
    .replaceAll(/\r?\n/gu, String.raw`\n`);
}

/** An instant as an ICS file writes it, such as 20270101T050000Z. */
function toCalendarTime(date: Date): string {
  return date.toISOString().replaceAll(/[:-]|\.\d+/gu, "");
}

/** A spreadsheet's cell, quoted where its text would end it. */
function toCell(text: string): string {
  return /[\n\r",]/u.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

/** The events as they are, each in the format asked for. */
function toEventFile(
  events: readonly CalendarEventRecord[],
  options: Readonly<EventFileOptions>,
): string {
  if (options.format === "ics") return toCalendarFile(events, options);

  return options.format === "csv"
    ? toSpreadsheetFile(events, options)
    : toJsonFile(events);
}

/** The events as JSON, an open start or end null. */
function toJsonFile(events: readonly CalendarEventRecord[]): string {
  return JSON.stringify(
    events.map((event) => ({
      attributes: readAttributeNames(event),
      durationMinutes: Number.isFinite(event.durationMinutes)
        ? event.durationMinutes
        : null,
      end: toKnownDate(event.end),
      id: event.id,
      name: event.name,
      note: event.note,
      start: toKnownDate(event.start),
      timezone: event.timezone,
    })),
    null,
    2,
  );
}

/** An event's start or end, or null for one beyond the data. */
function toKnownDate(date: Date): Date | null {
  return OPEN_EDGE_TIMES.has(date.getTime()) ? null : date;
}

/** The events as CSV: a row each, and a column for each attribute. */
function toSpreadsheetFile(
  events: readonly CalendarEventRecord[],
  { fields }: Readonly<EventFileOptions>,
): string {
  const rows: string[][] = [[...EVENT_HEADINGS, ...fields]];

  for (const event of events) {
    const held = readAttributeNames(event);

    rows.push([
      event.name,
      toSpreadsheetTime(toKnownDate(event.start)),
      toSpreadsheetTime(toKnownDate(event.end)),
      Number.isFinite(event.durationMinutes)
        ? String(event.durationMinutes)
        : "",
      event.note,
      ...fields.map((field) => held[field]?.join("; ") ?? ""),
    ]);
  }

  const lines = rows.map((row) => row.map((cell) => toCell(cell)).join(","));

  return `${BYTE_ORDER_MARK}${lines.join(LINE_END)}${LINE_END}`;
}

/** An instant as a spreadsheet reads a date, such as 2027-01-01 05:00:00. */
function toSpreadsheetTime(date: Date | null): string {
  return date === null ? "" : date.toISOString().slice(0, 19).replace("T", " ");
}
