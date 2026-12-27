import { renderHook } from "@testing-library/react";
import { createElement, type ReactNode } from "react";
import { describe, expect, it } from "vitest";

import {
  CalendarGroupsHarness,
  createLoadedGroup,
} from "../../../../../../../../../testing/calendar/calendar-groups";
import { createRecord } from "../../../../../../../../../testing/calendar/calendar-records";
import { useBandGroups } from "../../../calendar-month-grid/components/calendar-period-band/hooks/use-band-groups/use-band-groups";

import { useAllDayColumns } from "./use-all-day-columns";

import type {
  CalendarEventRecord,
  EventSpan,
  LoadedGroup,
} from "../../../../../../../calendar-frame/events-api.types";
import type { AllDayColumn } from "../../calendar-all-day.types";
import type {
  UseAllDayColumnsProperties,
  UseAllDayColumnsResult,
} from "./use-all-day-columns.types";

const OPTIONS = {
  days: [new Date("2026-03-03T00:00:00Z")],
  timeZone: "UTC",
};

const PLACE = "a2026-03-03";
// The column's own span is the second one counted.
const SPANS = [
  { first: "2026-01-01", last: "2026-01-02" },
  { first: "2026-03-02", last: "2026-03-04" },
];
// Sunday 1 to Saturday 7 March: each day's span, then the week's.
const WEEK_DAYS = [1, 2, 3, 4, 5, 6, 7].map(
  (day) => new Date(Date.UTC(2026, 2, day)),
);
const WEEK_SPANS = [
  { first: "2026-02-28", last: "2026-03-02" },
  { first: "2026-03-01", last: "2026-03-03" },
  { first: "2026-03-02", last: "2026-03-04" },
  { first: "2026-03-03", last: "2026-03-05" },
  { first: "2026-03-04", last: "2026-03-06" },
  { first: "2026-03-05", last: "2026-03-07" },
  { first: "2026-03-06", last: "2026-03-08" },
  { first: "2026-02-28", last: "2026-03-08" },
];
const NOON_DAYS = [new Date("2026-03-03T12:00:00Z")];

/** The column of 3 March over these groups, "Aspect" open in its place. */
function drawColumn(
  groups: readonly LoadedGroup[],
  timeZone = "UTC",
): AllDayColumn | undefined {
  const options = { days: NOON_DAYS, timeZone };
  const { result } = renderHook(() => useDrawnColumns(options), {
    wrapper: ({ children }: Readonly<{ children: ReactNode }>) =>
      createElement(CalendarGroupsHarness, {
        children,
        groups,
        open: [`${PLACE}/0:Aspect`],
        spans: SPANS,
      }),
  });

  return result.current.columns[0];
}

/** The events the open group of the 3 March column holds of these. */
function drawHeld(
  record: CalendarEventRecord,
  timeZone?: string,
): CalendarEventRecord[] | undefined {
  const group = createLoadedGroup("Aspect", {
    events: [record],
    spanCounts: [0, 1],
  });

  return drawColumn([group], timeZone)?.groups?.[0]?.events;
}

/** What the week of 1 March draws of these groups, "Aspect" open in its row and on Tuesday. */
function drawWeek(
  groups: readonly LoadedGroup[],
  spans: readonly EventSpan[] = WEEK_SPANS,
): UseAllDayColumnsResult {
  return renderHook(() => useDrawnColumns({ ...OPTIONS, days: WEEK_DAYS }), {
    wrapper: ({ children }: Readonly<{ children: ReactNode }>) =>
      createElement(CalendarGroupsHarness, {
        children,
        grouping: { levels: ["attributes"] },
        groups,
        open: ["w2026-03-01/0:Aspect", `${PLACE}/0:Aspect`],
        spans,
      }),
  }).result.current;
}

/** The hook drawing with the bars' own groups, as the all-day row hands them to it. */
function useDrawnColumns(
  options: Readonly<Omit<UseAllDayColumnsProperties, "toBandGroups">>,
): UseAllDayColumnsResult {
  const { toBandGroups } = useBandGroups({
    groupColors: undefined,
    timeZone: options.timeZone,
  });

  return useAllDayColumns({ ...options, toBandGroups });
}

describe(useAllDayColumns, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useAllDayColumns({ ...OPTIONS, toBandGroups: () => [] }),
    );

    expect(result.current).toStrictEqual({
      columns: [
        {
          day: "2026-03-03",
          groups: [],
          place: "a2026-03-03",
        },
      ],
      week: null,
    });
  });

  it("waits for its own counts while a month's, a span of which starts the day before, are still drawn", () => {
    const { result } = renderHook(() => useDrawnColumns(OPTIONS), {
      wrapper: ({ children }: Readonly<{ children: ReactNode }>) =>
        createElement(CalendarGroupsHarness, {
          children,
          grouping: { levels: ["attributes"] },
          groups: [createLoadedGroup("Aspect", { spanCounts: [1] })],
          spans: [{ first: "2026-03-02", last: "2026-03-31" }],
        }),
    });

    expect(result.current.columns[0]?.groups).toBeNull();
  });

  describe("a column", () => {
    it("counts a group's events running through the column's own span, in the column's all-day place", () => {
      const column = drawColumn([
        createLoadedGroup("Aspect", { spanCounts: [4, 2] }),
        createLoadedGroup("Uncounted"),
      ]);

      expect(column?.place).toBe(PLACE);
      expect(
        column?.groups?.map(({ count, label }) => [label, count]),
      ).toStrictEqual([["Aspect", 2]]);
    });

    it.each([
      ["from the day before to the day after", "02T18", "04T06", true],
      ["starting on the day", "03T00", "05T06", false],
      ["ending on the day", "01T18", "03T23", false],
      [
        "ending at the next midnight, so last on the day after",
        "02T18",
        "04T00",
        true,
      ],
      ["ending a minute into the next day", "02T18", "04T00:01", true],
    ])("holds or drops an event %s", (_name, start, end, held) => {
      const at = (time: string): string =>
        `2026-03-${time.length === 5 ? `${time}:00` : time}:00Z`;
      const record = createRecord("a", at(start), at(end));

      expect(drawHeld(record)).toStrictEqual(held ? [record] : []);
    });

    it("reads the event's days in the data's zone", () => {
      // 04:00 UTC on 4 March is still 3 March in New York, the column's day.
      const record = createRecord(
        "a",
        "2026-03-02T12:00:00Z",
        "2026-03-04T04:00:00Z",
      );

      expect(drawHeld(record)).toStrictEqual([record]);
      expect(drawHeld(record, "America/New_York")).toStrictEqual([]);
    });
  });

  describe("the week", () => {
    const through = createRecord(
      "through",
      "2026-02-28T12:00:00Z",
      "2026-03-08T12:00:00Z",
    );
    // It starts on the Sunday, so the hour grid draws that day of it.
    const fromSunday = createRecord(
      "fromSunday",
      "2026-03-01T06:00:00Z",
      "2026-03-08T12:00:00Z",
    );

    it("draws an event through all seven days once, and leaves it out of every column", () => {
      const { columns, week } = drawWeek([
        createLoadedGroup("Aspect", {
          events: [through, fromSunday],
          spanCounts: [1, 2, 2, 2, 2, 2, 2, 1],
        }),
      ]);

      expect(week).toMatchObject({
        groups: [{ count: 1, events: [{ id: "through" }] }],
        place: "w2026-03-01",
      });
      expect(
        columns.map(({ groups }) => groups?.map(({ count }) => count)),
      ).toStrictEqual([[], [1], [1], [1], [1], [1], [1]]);
      expect(columns[2]?.groups?.[0]?.events).toStrictEqual([fromSunday]);
    });

    it("is none when nothing runs through it", () => {
      const { columns, week } = drawWeek([
        createLoadedGroup("Aspect", {
          spanCounts: [0, 1, 1, 1, 1, 1, 1, 0],
        }),
      ]);

      expect(week).toBeNull();
      expect(columns[1]?.groups).toHaveLength(1);
    });

    it("waits, as its columns do, until its own span is counted", () => {
      const { columns, week } = drawWeek(
        [createLoadedGroup("Aspect", { spanCounts: [1, 1, 1, 1, 1, 1, 1] })],
        WEEK_SPANS.slice(0, -1),
      );

      expect(week?.groups).toBeNull();
      expect(columns.every(({ groups }) => groups === null)).toBe(true);
    });
  });
});
