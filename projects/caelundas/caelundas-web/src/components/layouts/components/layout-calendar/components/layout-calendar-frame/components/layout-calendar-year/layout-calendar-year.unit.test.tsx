import { render, renderHook, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useLayoutCalendar } from "../../../../hooks/use-layout-calendar/use-layout-calendar";

import { LayoutCalendarYear } from "./layout-calendar-year";

import type { LevelsGrouping } from "../../../../../../../calendar-frame/events-api.types";
import type { DateRangeNavigation } from "@codebase/presentation";
import type { ReactNode } from "react";

const ANCHOR = new Date("2026-03-04T12:00:00.000Z");
const OPENING = {
  expanded: new Set<string>(),
  groups: null,
  toggle: (): void => {},
};
const GROUPING: LevelsGrouping = { levels: [] };

const calendar = renderHook(() =>
  useLayoutCalendar({
    anchor: ANCHOR,
    compact: false,
    events: [],
    fields: [],
    grouping: GROUPING,
    layout: "calendar-year",
    opening: OPENING,
    timeZone: "UTC",
  }),
).result.current;

function Harness(): ReactNode {
  return (
    <LayoutCalendarYear
      anchor={ANCHOR}
      calendar={calendar}
      groupColors={undefined}
      onDateChange={vi.fn<(date: Date) => void>()}
      onNavigationChange={vi.fn<(navigation: DateRangeNavigation) => void>()}
      timeZone="UTC"
    />
  );
}

describe(LayoutCalendarYear, () => {
  it("applies its class name", () => {
    render(
      <LayoutCalendarYear
        anchor={ANCHOR}
        calendar={calendar}
        className="layout-calendar-year"
        groupColors={undefined}
        onDateChange={vi.fn<(date: Date) => void>()}
        onNavigationChange={vi.fn<(navigation: DateRangeNavigation) => void>()}
        timeZone="UTC"
      />,
    );

    expect(screen.getByTestId("layout-calendar-year").className).toBe(
      "layout-calendar-year",
    );
  });

  it("draws the grid of the year's month cells", () => {
    render(<Harness />);

    expect(screen.getByTestId("calendar-year-grid")).toBeDefined();
  });

  it("reports the year to the toolbar", () => {
    const onNavigationChange =
      vi.fn<(navigation: DateRangeNavigation) => void>();

    render(
      <LayoutCalendarYear
        anchor={ANCHOR}
        calendar={calendar}
        groupColors={undefined}
        onDateChange={vi.fn<(date: Date) => void>()}
        onNavigationChange={onNavigationChange}
        timeZone="UTC"
      />,
    );

    expect(onNavigationChange).toHaveBeenCalledWith(
      expect.objectContaining({ title: "2026" }),
    );
  });
});
