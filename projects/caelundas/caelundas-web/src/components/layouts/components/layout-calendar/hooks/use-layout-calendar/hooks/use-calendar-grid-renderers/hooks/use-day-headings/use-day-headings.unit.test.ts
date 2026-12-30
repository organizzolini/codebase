import {
  act,
  fireEvent,
  render,
  renderHook,
  screen,
} from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useDayHeadings } from "./use-day-headings";

import type { GridLayoutName } from "../../../../../../../../../query-bar/hooks/use-layout-parameters/layout-names.types";
import type { AllDayMode } from "../../../../../../components/calendar-all-day/calendar-all-day.types";
import type { UseDayHeadingsResult } from "./use-day-headings.types";

const DAY = new Date("2026-03-04T00:00:00Z");

/** The hook in a row in Name, and what it asked the row's state to be. */
function renderHeadings(): {
  onAllDayModeChange: (mode: AllDayMode) => void;
  result: { current: UseDayHeadingsResult };
} {
  const onAllDayModeChange = vi.fn<(mode: AllDayMode) => void>();
  const { result } = renderHook(() =>
    useDayHeadings({
      allDayMode: "grouped",
      layout: "calendar-week",
      onAllDayModeChange,
      onOpenDay: undefined,
      timeZone: "UTC",
    }),
  );

  return { onAllDayModeChange, result };
}

describe(useDayHeadings, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useDayHeadings({
        allDayMode: "grouped",
        layout: "calendar-week",
        onAllDayModeChange: undefined,
        onOpenDay: undefined,
        timeZone: "UTC",
      }),
    );

    expect(result.current).toStrictEqual({
      changeRowMode: expect.any(Function),
      getDayMode: expect.any(Function),
      renderDayHeader: expect.any(Function),
    });
  });

  it("steps one day of a week, and drops its state once the row is set", () => {
    const { onAllDayModeChange, result } = renderHeadings();

    render(result.current.renderDayHeader({ day: DAY, view: "week" }));
    fireEvent.click(screen.getByRole("button"));

    expect(result.current.getDayMode("2026-03-04")).toBe("expanded");
    expect(result.current.getDayMode("2026-03-05")).toBe("grouped");
    expect(onAllDayModeChange).not.toHaveBeenCalled();

    act(() => {
      result.current.changeRowMode("contracted");
    });

    expect(result.current.getDayMode("2026-03-04")).toBe("contracted");
    expect(onAllDayModeChange).toHaveBeenCalledExactlyOnceWith("contracted");
  });

  it("drops each day's state on another layout, so the day view's heading and row agree", () => {
    const { rerender, result } = renderHook(
      (layout: GridLayoutName) =>
        useDayHeadings({
          allDayMode: "grouped",
          layout,
          onAllDayModeChange: undefined,
          onOpenDay: undefined,
          timeZone: "UTC",
        }),
      { initialProps: "calendar-week" },
    );

    render(result.current.renderDayHeader({ day: DAY, view: "week" }));
    fireEvent.click(screen.getByRole("button"));

    expect(result.current.getDayMode("2026-03-04")).toBe("expanded");

    rerender("calendar-day");

    expect(result.current.getDayMode("2026-03-04")).toBe("grouped");
  });

  it("steps the whole row from the day view's heading, which is its one day", () => {
    const { onAllDayModeChange, result } = renderHeadings();

    render(result.current.renderDayHeader({ day: DAY, view: "day" }));
    fireEvent.click(screen.getByRole("button"));

    expect(onAllDayModeChange).toHaveBeenCalledExactlyOnceWith("expanded");
  });
});
