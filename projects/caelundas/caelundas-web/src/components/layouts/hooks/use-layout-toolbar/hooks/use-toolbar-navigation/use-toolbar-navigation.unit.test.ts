import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useToolbarNavigation } from "./use-toolbar-navigation";

import type { UseToolbarNavigationProperties } from "./use-toolbar-navigation.types";
import type { DateRangeNavigation } from "@codebase/presentation";

function renderNavigation(
  anchor: Date,
  layout: "calendar-day" | "calendar-week" = "calendar-week",
): {
  rerender: () => void;
  result: { current: ReturnType<typeof useToolbarNavigation> };
} {
  return renderHook(() =>
    useToolbarNavigation({ anchor, layout, timeZone: "UTC" }),
  );
}

const THURSDAY = new Date("2026-10-22T00:00:00.000Z");

// Whether a day is shown: the toolbar's today is the day, read in UTC.
function isDayShown(
  day: string,
  shown: Partial<UseToolbarNavigationProperties> &
    Pick<UseToolbarNavigationProperties, "layout">,
): boolean {
  vi.useFakeTimers({ now: new Date(`${day}T12:00:00.000Z`) });
  const { result } = renderHook(() =>
    useToolbarNavigation({ anchor: THURSDAY, timeZone: "UTC", ...shown }),
  );

  vi.useRealTimers();

  return result.current.navigation.isToday === true;
}

describe(useToolbarNavigation, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useToolbarNavigation({
        anchor: new Date(),
        layout: "calendar-week",
        timeZone: "UTC",
      }),
    );

    expect(result.current.navigation.title).toBe("");
    expect(result.current.navigation.isToday).toBe(true);
    expect(result.current).toStrictEqual({
      handleNavigationChange: expect.any(Function),
      navigation: expect.objectContaining({ title: "" }),
    });
  });

  it("says today is not shown when the view is anchored elsewhere", () => {
    const { result } = renderNavigation(new Date(Date.UTC(2000, 0, 1)));

    expect(result.current.navigation.isToday).toBe(false);
  });

  it("tells a day a layout shows from one it does not", () => {
    vi.useFakeTimers({ now: new Date("2026-03-04T12:00:00.000Z") });
    const shown = renderNavigation(
      new Date("2026-03-04T00:00:00.000Z"),
      "calendar-day",
    );
    const hidden = renderNavigation(
      new Date("2026-03-05T00:00:00.000Z"),
      "calendar-day",
    );
    vi.useRealTimers();

    expect(shown.result.current.navigation.isToday).toBe(true);
    expect(hidden.result.current.navigation.isToday).toBe(false);
  });

  it("shows the day a day view opens on, and no other", () => {
    expect(isDayShown("2026-10-22", { layout: "calendar-day" })).toBe(true);
    expect(isDayShown("2026-10-21", { layout: "calendar-day" })).toBe(false);
    expect(isDayShown("2026-10-23", { layout: "calendar-day" })).toBe(false);
  });

  it("shows the whole week around the day it opens on", () => {
    expect(isDayShown("2026-10-18", { layout: "calendar-week" })).toBe(true);
    expect(isDayShown("2026-10-24", { layout: "calendar-week" })).toBe(true);
    expect(isDayShown("2026-10-17", { layout: "calendar-week" })).toBe(false);
    expect(isDayShown("2026-10-25", { layout: "calendar-week" })).toBe(false);
  });

  it("shows the days of the month around the day it opens on", () => {
    expect(isDayShown("2026-10-01", { layout: "calendar-month" })).toBe(true);
    expect(isDayShown("2026-10-31", { layout: "calendar-month" })).toBe(true);
    expect(isDayShown("2026-12-15", { layout: "calendar-month" })).toBe(false);
  });

  it("follows the table's days and the timeline's scale", () => {
    const table = { lastDay: "2026-11-30" };

    expect(isDayShown("2026-11-10", { ...table, layout: "charts" })).toBe(true);
    expect(isDayShown("2026-11-10", { ...table, layout: "table" })).toBe(true);
    expect(isDayShown("2026-12-30", { ...table, layout: "table" })).toBe(false);
    expect(
      isDayShown("2026-10-20", { layout: "timeline", scale: "week" }),
    ).toBe(true);
    expect(
      isDayShown("2026-10-29", { layout: "timeline", scale: "week" }),
    ).toBe(false);
  });

  it("reads today in the zone, which can be a day ahead of UTC", () => {
    vi.useFakeTimers({ now: new Date("2026-03-04T11:00:00.000Z") });
    const ahead = renderHook(() =>
      useToolbarNavigation({
        anchor: new Date("2026-03-05T00:00:00.000Z"),
        layout: "calendar-day",
        timeZone: "Pacific/Kiritimati",
      }),
    );
    const behind = renderHook(() =>
      useToolbarNavigation({
        anchor: new Date("2026-03-04T00:00:00.000Z"),
        layout: "calendar-day",
        timeZone: "Pacific/Kiritimati",
      }),
    );
    vi.useRealTimers();

    expect(ahead.result.current.navigation.isToday).toBe(true);
    expect(behind.result.current.navigation.isToday).toBe(false);
  });

  it("draws the title a view reports and calls its latest buttons", () => {
    const { result } = renderNavigation(new Date());
    const next = vi.fn<() => void>();
    const reported: DateRangeNavigation = {
      isToday: false,
      next,
      prev: vi.fn<() => void>(),
      title: "March 2026",
      today: vi.fn<() => void>(),
    };

    act(() => {
      result.current.handleNavigationChange(reported);
    });
    result.current.navigation.next();

    expect(result.current.navigation.title).toBe("March 2026");
    expect(next).toHaveBeenCalledExactlyOnceWith();
  });

  it("keeps its navigation and handler across a rerender", () => {
    const { rerender, result } = renderNavigation(THURSDAY);
    const first = result.current;

    rerender();

    expect(result.current.navigation).toBe(first.navigation);
    expect(result.current.handleNavigationChange).toBe(
      first.handleNavigationChange,
    );
  });
});
