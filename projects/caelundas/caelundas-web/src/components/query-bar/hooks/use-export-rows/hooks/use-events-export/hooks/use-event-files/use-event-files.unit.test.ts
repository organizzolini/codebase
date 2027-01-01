import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  createEventRecord,
  createRecord,
} from "../../../../../../../../../testing/calendar/calendar-records";
import {
  OPEN_END,
  OPEN_START,
} from "../../../../../../../calendar-frame/events-api.constants";

import { useEventFiles } from "./use-event-files";

import type { EventFileOptions } from "./use-event-files.types";

const { toEventFile } = renderHook(() => useEventFiles()).result.current;

const OPTIONS: EventFileOptions = {
  createdAt: new Date("2026-03-01T09:30:15.250Z"),
  fields: ["Body", "Kind"],
  format: "ics",
  span: {
    end: new Date("2026-04-01T04:00:00.000Z"),
    start: new Date("2026-03-01T05:00:00.000Z"),
  },
};

const OPEN_EVENT = createEventRecord({
  durationMinutes: Infinity,
  end: OPEN_END,
  note: "Always",
  start: OPEN_START,
});

/** The lines of an ICS file, its folds undone as a calendar undoes them. */
function readLines(...events: Parameters<typeof toEventFile>[0]): string[] {
  return toEventFile(events, OPTIONS).replaceAll("\r\n ", "").split("\r\n");
}

describe(useEventFiles, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useEventFiles());

    expect(result.current).toStrictEqual({
      toEventFile: expect.any(Function),
    });
  });

  it("writes an event as a calendar imports it", () => {
    expect(
      readLines(
        createRecord(
          "trine",
          "2026-03-04T10:00:00.000Z",
          "2026-03-05T11:30:00.000Z",
          ["Aspect", "Exact", "Exact"],
        ),
      ),
    ).toStrictEqual([
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Caelundas//Events//EN",
      "CALSCALE:GREGORIAN",
      "X-WR-CALNAME:Caelundas",
      "BEGIN:VEVENT",
      "UID:trine@caelundas.organizzolini.net",
      "DTSTAMP:20260301T093015Z",
      "DTSTART:20260304T100000Z",
      "DTEND:20260305T113000Z",
      "SUMMARY:trine",
      "DESCRIPTION:trine",
      "CATEGORIES:Aspect,Exact",
      "TRANSP:TRANSPARENT",
      "END:VEVENT",
      "END:VCALENDAR",
      "",
    ]);
  });

  it("gives an instant no end and an event of no attributes no categories", () => {
    const file = toEventFile([createEventRecord()], OPTIONS);

    expect(file).not.toContain("DTEND");
    expect(file).not.toContain("CATEGORIES");
  });

  it("escapes what a calendar reads as its own", () => {
    expect(readLines(createEventRecord({ name: "a,b;c\\d\ne" }))).toContain(
      String.raw`SUMMARY:a\,b\;c\\d\ne`,
    );
  });

  it("folds a long line at 75 bytes without splitting a character", () => {
    const name = "♂️ Mars trine ♀️ Venus ".repeat(8);
    const lines = toEventFile([createEventRecord({ name })], OPTIONS).split(
      "\r\n",
    );
    const sizes = lines.map((line) => new TextEncoder().encode(line).length);

    expect(Math.max(...sizes)).toBeLessThanOrEqual(75);
    expect(lines.join("\n")).not.toContain("\uFFFD");
    expect(readLines(createEventRecord({ name }))).toContain(`SUMMARY:${name}`);
  });

  it("bounds an open event by the days exported, and says so", () => {
    expect(readLines(OPEN_EVENT)).toStrictEqual(
      expect.arrayContaining([
        "DTSTART:20260301T050000Z",
        "DTEND:20260401T040000Z",
        String.raw`DESCRIPTION:Always\nStarts before the first date Caelundas covers.\nEnds after the last date Caelundas covers.`,
      ]),
    );
  });

  it("gives no end to an open event that ends as the days start", () => {
    const file = toEventFile(
      [createEventRecord({ end: OPTIONS.span.start, start: OPEN_START })],
      OPTIONS,
    );

    expect(file).toContain("DTSTART:20260301T050000Z");
    expect(file).not.toContain("DTEND");
  });

  it("writes a spreadsheet with a column for each attribute", () => {
    const file = toEventFile(
      [
        createEventRecord({
          attributes: [
            {
              depth: 0,
              id: "body",
              name: "Body",
              names: ["Body"],
              path: "body",
            },
            {
              depth: 1,
              id: "mars",
              name: "Mars",
              names: ["Body", "Mars"],
              path: "body_mars",
            },
            {
              depth: 1,
              id: "venus",
              name: "Venus",
              names: ["Body", "Venus"],
              path: "body_venus",
            },
          ],
          name: 'The "red", one',
          note: "Plain",
        }),
        OPEN_EVENT,
      ],
      { ...OPTIONS, format: "csv" },
    );

    expect(file).toBe(
      [
        "\uFEFFName,Start (UTC),End (UTC),Duration (minutes),Note,Body,Kind",
        '"The ""red"", one",2026-03-04 10:00:00,2026-03-04 10:00:00,0,Plain,Mars; Venus,',
        "Event,,,,Always,,",
        "",
      ].join("\r\n"),
    );
  });

  it("writes JSON with an open edge null", () => {
    const file = toEventFile(
      [createRecord("trine", "2026-03-04T10:00:00.000Z"), OPEN_EVENT],
      {
        ...OPTIONS,
        format: "json",
      },
    );

    expect(JSON.parse(file)).toStrictEqual([
      {
        attributes: { Kind: ["Aspect"] },
        durationMinutes: 0,
        end: "2026-03-04T10:00:00.000Z",
        id: "trine",
        name: "trine",
        note: "trine",
        start: "2026-03-04T10:00:00.000Z",
        timezone: "UTC",
      },
      {
        attributes: {},
        durationMinutes: null,
        end: null,
        id: "event",
        name: "Event",
        note: "Always",
        start: null,
        timezone: "UTC",
      },
    ]);
  });
});
