import { render, renderHook, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useLayoutCalendar } from "../../../../hooks/use-layout-calendar/use-layout-calendar";

import { LayoutCalendarWeek } from "./layout-calendar-week";

import type { EventGroupLevelInput } from "../../../../../../../calendar-frame/events-api.types";
import type { ToolbarNavigation } from "../../../../../../hooks/use-layout-toolbar/hooks/use-toolbar-navigation/use-toolbar-navigation.types";
import type { UseLayoutCalendarResult } from "../../../../hooks/use-layout-calendar/use-layout-calendar.types";
import type { ReactNode } from "react";

const ANCHOR = new Date("2026-03-04T12:00:00.000Z");
const OPENING = {
  expanded: new Set<string>(),
  groups: null,
  toggle: (): void => {},
};
const GROUPING: readonly EventGroupLevelInput[] = [];

function Harness(properties: Readonly<{ scale: "day" | "week" }>): ReactNode {
  return (
    <LayoutCalendarWeek
      calendar={useScale(`calendar-${properties.scale}`)}
      onDateChange={vi.fn<(date: Date) => void>()}
      onNavigationChange={vi.fn<(navigation: ToolbarNavigation) => void>()}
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
        onDateChange={vi.fn<(date: Date) => void>()}
        onNavigationChange={vi.fn<(navigation: ToolbarNavigation) => void>()}
        scale="week"
      />,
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
        onDateChange={vi.fn<(date: Date) => void>()}
        onNavigationChange={vi.fn<(navigation: ToolbarNavigation) => void>()}
        scale="week"
      />,
    );

    expect(container.innerHTML).toContain(
      "[data-slot=event-calendar-event]]:touch-auto",
    );
  });

  it("marks the week as the scale it shows", () => {
    render(<Harness scale="week" />);

    expect(screen.getByTestId("layout-calendar-week").dataset["scale"]).toBe(
      "week",
    );
  });

  it("marks the day as the scale it shows", () => {
    render(<Harness scale="day" />);

    expect(screen.getByTestId("layout-calendar-week").dataset["scale"]).toBe(
      "day",
    );
  });
});
