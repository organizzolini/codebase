import { render, renderHook, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useLayoutCalendar } from "../../../../hooks/use-layout-calendar/use-layout-calendar";

import { LayoutCalendarMonth } from "./layout-calendar-month";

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
    layout: "calendar-month",
    opening: OPENING,
    timeZone: "UTC",
  }),
).result.current;

function Harness(): ReactNode {
  return (
    <LayoutCalendarMonth
      anchor={ANCHOR}
      calendar={calendar}
      groupColors={undefined}
      onDateChange={vi.fn<(date: Date) => void>()}
      onNavigationChange={vi.fn<(navigation: DateRangeNavigation) => void>()}
      timeZone="UTC"
    />
  );
}

describe(LayoutCalendarMonth, () => {
  it("applies its class name", () => {
    render(
      <LayoutCalendarMonth
        anchor={ANCHOR}
        calendar={calendar}
        className="layout-calendar-month"
        groupColors={undefined}
        onDateChange={vi.fn<(date: Date) => void>()}
        onNavigationChange={vi.fn<(navigation: DateRangeNavigation) => void>()}
        timeZone="UTC"
      />,
    );

    expect(screen.getByTestId("layout-calendar-month").className).toBe(
      "layout-calendar-month",
    );
  });

  it("draws the grid of the month's day cells", () => {
    render(<Harness />);

    expect(screen.getByTestId("calendar-month-grid")).toBeDefined();
  });
});
