import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  dateRule,
  periodRule,
} from "../../../../../../../testing/event-filters";

import { useLayout } from "./use-layout";

import type { CalendarSearch } from "../use-layout-query/calendar-search.types";

vi.hoisted(() => {
  vi.resetModules();
});

const navigate = vi.hoisted(() =>
  vi.fn<
    (options: {
      replace: boolean;
      search: (previous: CalendarSearch) => CalendarSearch;
    }) => Promise<void>
  >(),
);

const link = vi.hoisted(() => ({ current: {} as { layout?: string } }));

vi.mock(import("@tanstack/react-router"), () => ({
  useNavigate: () => navigate as never,
  useSearch: (() => link.current) as never,
}));

/**
 * The search the latest navigation wrote, over an empty one or the one given.
 */
function readWritten(previous: CalendarSearch = {}): {
  replace: boolean;
  search: CalendarSearch;
} {
  const [options] = navigate.mock.lastCall ?? [];

  if (options === undefined) {
    throw new Error("Expected a navigation");
  }

  return { replace: options.replace, search: options.search(previous) };
}

describe(useLayout, () => {
  afterEach(() => {
    vi.useRealTimers();
    link.current = {};
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useLayout("America/New_York"));

    expect(result.current).toStrictEqual({
      handleDateChange: expect.any(Function),
      handleDayOpen: expect.any(Function),
      handleDayScroll: expect.any(Function),
      handleLayoutChange: expect.any(Function),
      handleRangeChange: expect.any(Function),
    });
  });

  it("opens the layout below a day as a new entry, keeping the rest of the link", () => {
    const { result } = renderHook(() => useLayout("America/New_York"));

    result.current.handleDayOpen("week", "2026-03-12");

    expect(readWritten()).toStrictEqual({
      replace: false,
      search: {
        filtering: { rules: [dateRule("2026-03-08", "2026-03-14")] },
        layout: "calendar-week",
        pagination: undefined,
      },
    });
  });

  it("shows the period of a day scrolled to in the same entry, keeping the page's place", () => {
    const { result } = renderHook(() => useLayout("America/New_York"));

    result.current.handleDayScroll("2026-03-12");

    expect(
      readWritten({
        layout: "calendar-week",
        pagination: { page: 2, size: 50 },
      }),
    ).toMatchObject({
      replace: true,
      search: {
        filtering: { rules: [dateRule("2026-03-08", "2026-03-14")] },
        pagination: { page: 2, size: 50 },
      },
    });
  });

  it("shows a day at another scale of the timeline, which stays the layout", () => {
    link.current = { layout: "timeline" };

    const { result } = renderHook(() => useLayout("America/New_York"));

    result.current.handleDayOpen("week", "2026-03-12");

    expect(
      readWritten({
        filtering: { rules: [dateRule("2026-01-01", "2026-12-31")] },
        layout: "timeline",
      }).search,
    ).toMatchObject({
      filtering: { rules: [dateRule("2026-03-08", "2026-03-14")] },
      layout: "timeline",
    });
  });

  it("snaps the linked days to a new calendar layout, leaving them for any other", () => {
    const { result } = renderHook(() => useLayout("America/New_York"));
    const linked = {
      filtering: { rules: [dateRule("2026-12-23", "2026-12-31")] },
    };

    result.current.handleLayoutChange("calendar-week");

    expect(readWritten(linked).search.filtering?.rules).toStrictEqual([
      dateRule("2026-12-20", "2026-12-26"),
    ]);

    result.current.handleLayoutChange("table");

    expect(readWritten(linked).search.filtering?.rules).toStrictEqual(
      linked.filtering.rules,
    );
  });

  it("writes no days on a layout change of a link that names none", () => {
    const { result } = renderHook(() => useLayout("America/New_York"));

    result.current.handleLayoutChange("calendar-week");

    expect(readWritten().search).not.toHaveProperty("filtering");
  });

  it("shows the period of an instant's day in the data's zone", () => {
    const { result } = renderHook(() => useLayout("America/New_York"));

    result.current.handleDateChange(new Date("2027-01-01T03:00:00.000Z"));

    expect(
      readWritten({ layout: "calendar-day" }).search.filtering?.rules,
    ).toStrictEqual([dateRule("2026-12-31")]);
  });

  it("writes a range's days, snapped to the layout", () => {
    const { result } = renderHook(() => useLayout("America/New_York"));
    const range = { from: "2026-11-03", to: "2026-11-09" };

    result.current.handleRangeChange("table", range);

    expect(readWritten().search.filtering?.rules).toStrictEqual([
      dateRule("2026-11-03", "2026-11-09"),
    ]);

    result.current.handleRangeChange("calendar-week", range);

    expect(readWritten().search.filtering?.rules).toStrictEqual([
      dateRule("2026-11-01", "2026-11-07"),
    ]);
  });

  it.each([
    ["calendar-week", "this-week"],
    ["calendar-month", "this-month"],
    ["table", "this-year"],
  ] as const)("keeps the word picked on %s", (layout, word) => {
    const { result } = renderHook(() => useLayout("America/New_York"));

    result.current.handleRangeChange(layout, {
      from: "2026-12-01",
      to: "2026-12-31",
      word,
    });

    expect(readWritten().search.filtering?.rules).toStrictEqual([
      periodRule(word),
    ]);
  });

  it("writes fixed dates for a picked word the layout draws less of", () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-25T12:00:00Z"));
    const { result } = renderHook(() => useLayout("America/New_York"));

    result.current.handleRangeChange("calendar-month", {
      from: "2026-01-01",
      to: "2026-12-31",
      word: "this-year",
    });

    expect(readWritten().search.filtering?.rules).toStrictEqual([
      dateRule("2025-12-28", "2026-01-31"),
    ]);
  });

  it("writes fixed dates for an arrow's or a cell's days over a word", () => {
    const { result } = renderHook(() => useLayout("America/New_York"));

    result.current.handleRangeChange("table", {
      from: "2027-01-01",
      to: "2027-01-31",
    });

    expect(
      readWritten({ filtering: { rules: [periodRule("this-month")] } }).search
        .filtering?.rules,
    ).toStrictEqual([dateRule("2027-01-01", "2027-01-31")]);
  });
});
