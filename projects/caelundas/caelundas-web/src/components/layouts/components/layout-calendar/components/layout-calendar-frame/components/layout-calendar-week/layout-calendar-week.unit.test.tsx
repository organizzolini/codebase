import { render, renderHook, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { createRouterQueryWrapper } from "../../../../../../../../../testing/api/query-client";
import { useLayoutCalendar } from "../../../../hooks/use-layout-calendar/use-layout-calendar";

import { LayoutCalendarWeek } from "./layout-calendar-week";

import type { FacetsGrouping } from "../../../../../../../calendar-frame/events-api.types";
import type { UseLayoutCalendarResult } from "../../../../hooks/use-layout-calendar/use-layout-calendar.types";
import type { LayoutCalendarWeekProperties } from "./layout-calendar-week";
import type { DateRangeNavigation } from "@codebase/presentation";
import type { ReactNode } from "react";

const ANCHOR = new Date("2026-03-04T12:00:00.000Z");
const DAYS = ["2026-02-22", "2026-03-14"] as const;
const OPENING = {
  expanded: new Set<string>(),
  groups: null,
  toggle: (): void => {},
};
const HOURS: LayoutCalendarWeekProperties["hours"] = {
  anchorDay: "2026-03-04",
  compact: false,
  days: DAYS,
  events: [],
  isDivided: false,
  onDayScroll: () => {},
  pending: new Set<string>(),
  period: ["2026-03-01", "2026-03-07"],
  timeZone: "UTC",
};
const GROUPING: FacetsGrouping = { facets: [] };

function Harness(properties: Readonly<{ scale: "day" | "week" }>): ReactNode {
  return (
    <LayoutCalendarWeek
      calendar={useScale(`calendar-${properties.scale}`)}
      hours={HOURS}
      onDateChange={vi.fn<(date: Date) => void>()}
      onNavigationChange={vi.fn<(navigation: DateRangeNavigation) => void>()}
      scale={properties.scale}
    />
  );
}

/**
 * Reads what the layout draws one scale of the calendar from.
 */
function useScale(
  scale: "calendar-day" | "calendar-week",
): UseLayoutCalendarResult {
  return useLayoutCalendar({
    anchor: ANCHOR,
    compact: false,
    days: DAYS,
    events: [],
    fields: [],
    grouping: GROUPING,
    layout: scale,
    opening: OPENING,
    timeZone: "UTC",
  });
}

describe(LayoutCalendarWeek, () => {
  it("applies its class name", () => {
    const { result } = renderHook(() => useScale("calendar-week"));

    render(
      <LayoutCalendarWeek
        calendar={result.current}
        className="layout-calendar-week"
        hours={HOURS}
        onDateChange={vi.fn<(date: Date) => void>()}
        onNavigationChange={vi.fn<(navigation: DateRangeNavigation) => void>()}
        scale="week"
      />,
      { wrapper: createRouterQueryWrapper() },
    );

    expect(screen.getByTestId("layout-calendar-week").className).toBe(
      "layout-calendar-week",
    );
  });

  it("lets a swipe that starts on an event scroll", () => {
    const { result } = renderHook(() => useScale("calendar-week"));

    const { container } = render(
      <LayoutCalendarWeek
        calendar={result.current}
        hours={HOURS}
        onDateChange={vi.fn<(date: Date) => void>()}
        onNavigationChange={vi.fn<(navigation: DateRangeNavigation) => void>()}
        scale="week"
      />,
      { wrapper: createRouterQueryWrapper() },
    );

    expect(container.innerHTML).toContain(
      "[data-slot=event-calendar-event]]:touch-auto",
    );
  });

  it("marks the week as the scale it shows", () => {
    render(<Harness scale="week" />, { wrapper: createRouterQueryWrapper() });

    expect(screen.getByTestId("layout-calendar-week").dataset["scale"]).toBe(
      "week",
    );
  });

  it("marks the day as the scale it shows", () => {
    render(<Harness scale="day" />, { wrapper: createRouterQueryWrapper() });

    expect(screen.getByTestId("layout-calendar-week").dataset["scale"]).toBe(
      "day",
    );
  });
});
