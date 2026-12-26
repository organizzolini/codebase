import { renderHook } from "@testing-library/react";
import { createElement, type ReactNode } from "react";
import { describe, expect, it } from "vitest";

import {
  CalendarGroupsHarness,
  createLoadedGroup,
} from "../../../../../../../../../testing/calendar/calendar-groups";

import { useAllDayColumns } from "./use-all-day-columns";

const OPTIONS = {
  days: [new Date("2026-03-03T00:00:00Z")],
  groupColors: undefined,
  timeZone: "UTC",
};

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
});
