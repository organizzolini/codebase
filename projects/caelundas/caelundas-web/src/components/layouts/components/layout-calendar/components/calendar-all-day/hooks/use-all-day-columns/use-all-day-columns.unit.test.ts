import { renderHook } from "@testing-library/react";
import { createElement, type ReactNode } from "react";
import { describe, expect, it } from "vitest";

import {
  CalendarGroupsHarness,
  createLoadedGroup,
} from "../../../../../../../../../testing/calendar/calendar-groups";
import { createRecord } from "../../../../../../../../../testing/calendar/calendar-records";

import { useAllDayColumns } from "./use-all-day-columns";

import type {
  CalendarEventRecord,
  LoadedGroup,
} from "../../../../../../../calendar-frame/events-api.types";
import type { AllDayColumn } from "../../calendar-all-day.types";

const OPTIONS = {
  days: [new Date("2026-03-03T00:00:00Z")],
  groupColors: undefined,
  timeZone: "UTC",
};

const PLACE = "a2026-03-03";
// The column's own span is the second one counted.
const SPANS = [
  { first: "2026-01-01", last: "2026-01-02" },
  { first: "2026-03-02", last: "2026-03-04" },
];
const NOON_DAYS = [new Date("2026-03-03T12:00:00Z")];

/** The column of 3 March over these groups, "Aspect" open in its place. */
function drawColumn(
  groups: readonly LoadedGroup[],
  timeZone = "UTC",
): AllDayColumn | undefined {
  const options = { days: NOON_DAYS, groupColors: undefined, timeZone };
  const { result } = renderHook(() => useAllDayColumns(options), {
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

describe(useAllDayColumns, () => {
  it("returns its result", () => {
    const { result } = renderHook(() => useAllDayColumns(OPTIONS));

    expect(result.current).toStrictEqual({
      columns: [
        {
          day: "2026-03-03",
          groups: [],
          place: "a2026-03-03",
          time: Date.parse("2026-03-03T00:00:00Z"),
        },
      ],
    });
  });

  it("waits for its own counts while a month's, a span of which starts the day before, are still drawn", () => {
    const { result } = renderHook(() => useAllDayColumns(OPTIONS), {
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

  describe("toColumnView", () => {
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
});
