import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  attributeValue,
  valuedAttribute,
} from "../../../../../../../../../testing/calendar/calendar-builders";
import { createRecord } from "../../../../../../../../../testing/calendar/calendar-records";
import { createEventGroupFields } from "../../../../../../../query-bar/hooks/use-layout-parameters/hooks/use-layout-query/calendar-search.utilities";

import { useHourDays } from "./use-hour-days";

import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";
import type { HourDay } from "../../calendar-hour-grid.types";
import type {
  UseHourDaysProperties,
  UseHourDaysResult,
} from "./use-hour-days.types";
import type { CalendarEvent } from "@codebase/presentation";

const FIELDS = createEventGroupFields([
  valuedAttribute({
    id: "kind",
    name: "Kind",
    values: [
      attributeValue({ count: 1, id: "kind-aspect", name: "Aspect" }),
      attributeValue({ count: 1, id: "kind-eclipse", name: "Eclipse" }),
    ],
  }),
]);
const PROPERTIES: UseHourDaysProperties = {
  blocks: [],
  days: ["2026-03-01", "2026-03-07"],
  events: [],
  isDivided: false,
  pending: new Set(),
  period: ["2026-03-01", "2026-03-07"],
  timeZone: "UTC",
  view: {
    colorOf: undefined,
    colors: undefined,
    fields: FIELDS,
    grouping: { facets: ["kind"] },
  },
};
const SHOWN_DAY = "2026-03-04";

// Two of Wednesday morning overlap, and one is of both kinds.
const BOTH = createRecord(
  "both",
  "2026-03-04T10:00:00Z",
  "2026-03-04T11:00:00Z",
  ["Aspect", "Eclipse"],
);
const ASPECT = createRecord(
  "aspect",
  "2026-03-04T10:30:00Z",
  "2026-03-04T11:30:00Z",
);
// Runs through Tuesday and Wednesday.
const LONG = createRecord(
  "long",
  "2026-03-02T12:00:00Z",
  "2026-03-05T12:00:00Z",
);
const WHOLE = createRecord(
  "whole",
  "2026-02-20T12:00:00Z",
  "2026-03-20T12:00:00Z",
);

function build(
  change: Partial<UseHourDaysProperties> & {
    events?: readonly CalendarEventRecord[];
  },
): UseHourDaysResult {
  return renderHook(() => useHourDays({ ...PROPERTIES, ...change })).result
    .current;
}

/** Each column's group, its blocks and what runs through it. */
function readColumns(day: HourDay): unknown[] {
  return day.columns.map(({ events, groups, lanes, segments }) => ({
    blocks: segments.map(({ occurrence }) => occurrence.eventId),
    groups: groups.map(({ label }) => label),
    lanes,
    through: events.map(({ id }) => id),
  }));
}

function readDay({ days }: UseHourDaysResult, name = SHOWN_DAY): HourDay {
  const found = days.find(({ day }) => day === name);

  if (found === undefined) throw new Error(`Expected the day ${name}`);

  return found;
}

function toBlock(
  event: CalendarEventRecord,
): CalendarEvent<CalendarEventRecord> {
  return {
    data: event,
    end: event.end,
    id: event.id,
    start: event.start,
    title: event.name,
  };
}

describe(useHourDays, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useHourDays({
        ...PROPERTIES,
        days: [SHOWN_DAY, SHOWN_DAY],
      }),
    );

    expect(result.current).toStrictEqual({
      days: [
        {
          columns: [
            {
              day: SHOWN_DAY,
              events: [],
              groups: [],
              id: SHOWN_DAY,
              isLast: true,
              lanes: 1,
              segments: [],
            },
          ],
          date: new Date("2026-03-04T00:00:00.000Z"),
          day: SHOWN_DAY,
          groups: [],
          place: expect.stringContaining(SHOWN_DAY),
        },
      ],
      weeks: [{ groups: [], place: expect.stringContaining(SHOWN_DAY) }],
    });
  });

  it("orders a column's blocks by their start, whatever order they come in", () => {
    const day = readDay(build({ blocks: [toBlock(ASPECT), toBlock(BOTH)] }));

    expect(
      day.columns[0]?.segments.map(({ occurrence }) => occurrence.eventId),
    ).toStrictEqual(["both", "aspect"]);
  });

  it("leaves a day whole when nothing divides it, its all-day groups of what runs through it", () => {
    const day = readDay(
      build({
        blocks: [BOTH, ASPECT].map((event) => toBlock(event)),
        events: [BOTH, ASPECT, LONG],
      }),
    );

    expect(readColumns(day)).toStrictEqual([
      { blocks: ["both", "aspect"], groups: [], lanes: 2, through: [] },
    ]);
    expect(day.groups?.map(({ count, label }) => [label, count])).toStrictEqual(
      [["Aspect", 1]],
    );
  });

  it("divides a day into a column a group, an event of two groups in both", () => {
    const day = readDay(
      build({
        blocks: [BOTH, ASPECT].map((event) => toBlock(event)),
        events: [BOTH, ASPECT, LONG],
        isDivided: true,
      }),
    );

    expect(readColumns(day)).toStrictEqual([
      {
        blocks: ["both", "aspect"],
        groups: ["Aspect"],
        lanes: 2,
        through: ["long"],
      },
      { blocks: ["both"], groups: ["Eclipse"], lanes: 1, through: [] },
    ]);
    expect(day.columns.map(({ isLast }) => isLast)).toStrictEqual([
      false,
      true,
    ]);
    // Its columns list what runs through it.
    expect(day.groups).toStrictEqual([]);
  });

  it("nests a second facet's columns under the first's groups", () => {
    const { days } = build({
      blocks: [toBlock(BOTH)],
      events: [BOTH],
      isDivided: true,
      view: { ...PROPERTIES.view, grouping: { facets: ["kind", "id"] } },
    });

    expect(
      readDay({ days, weeks: [] }).columns.map(({ groups }) =>
        groups.map(({ level }) => level),
      ),
    ).toStrictEqual([
      [0, 1],
      [0, 1],
    ]);
  });

  it("keeps one empty column for a divided day of no events", () => {
    const day = readDay(build({ isDivided: true }));

    expect(readColumns(day)).toStrictEqual([
      { blocks: [], groups: [], lanes: 1, through: [] },
    ]);
  });

  it("puts what runs through a whole week in its week alone", () => {
    const week = build({ events: [WHOLE] });

    expect(
      week.weeks.map(({ groups }) => groups?.map(({ count }) => count)),
    ).toStrictEqual([[1]]);
    expect(readDay(week).groups).toStrictEqual([]);
  });

  it("knows the week of a day loaded with the page, before the week is read", () => {
    const { weeks } = build({
      days: ["2026-03-01", "2026-03-14"],
      events: [WHOLE],
      pending: new Set(["2026-03-01", "2026-03-08"]),
      period: [SHOWN_DAY, SHOWN_DAY],
    });

    expect(weeks.map(({ groups }) => groups?.length)).toStrictEqual([
      1,
      undefined,
    ]);
  });

  it("gives no groups for a week still to be read, save the days loaded with the page", () => {
    const { days, weeks } = build({
      days: ["2026-03-01", "2026-03-14"],
      pending: new Set(["2026-03-01", "2026-03-08"]),
      period: [SHOWN_DAY, SHOWN_DAY],
    });

    expect(readDay({ days, weeks }).groups).toStrictEqual([]);
    expect(readDay({ days, weeks }, "2026-03-05").groups).toBeNull();
    expect(weeks.map(({ groups }) => groups)).toStrictEqual([[], null]);
  });

  it("gives no groups for the period itself while the page is another's", () => {
    const pending = new Set(["2026-03-01"]);

    expect(readDay(build({ isStale: true, pending })).groups).toBeNull();
    expect(readDay(build({ isStale: true })).groups).toStrictEqual([]);
  });

  it("ends a day of 25 hours with its column", () => {
    // New York leaves daylight time on 1 November.
    const late = createRecord(
      "late",
      "2026-11-02T04:30:00Z",
      "2026-11-02T05:00:00Z",
    );
    const { days } = build({
      blocks: [toBlock(late)],
      days: ["2026-11-01", "2026-11-01"],
      events: [late],
      timeZone: "America/New_York",
    });

    expect(days[0]?.columns[0]?.segments[0]).toMatchObject({
      endMin: 1440,
      startMin: 1425,
    });
  });

  it("places a block by its minutes in the calendar's zone, and skips an event of no time", () => {
    const lost = createRecord("lost", "never");
    const { days } = build({
      blocks: [toBlock(BOTH), toBlock(lost)],
      events: [BOTH, lost],
      timeZone: "America/New_York",
    });
    const segments = days.flatMap(({ columns }) => columns[0]?.segments ?? []);

    expect(
      segments.map(({ endMin, startMin }) => [startMin, endMin]),
    ).toStrictEqual([[300, 360]]);
  });
});
