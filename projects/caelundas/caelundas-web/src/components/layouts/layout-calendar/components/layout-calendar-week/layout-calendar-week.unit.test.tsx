import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useLayoutCalendar } from "../../../../../hooks/layout-calendar/use-layout-calendar/use-layout-calendar";

import { LayoutCalendarWeek } from "./layout-calendar-week";

import type { EventGroupLevelInput } from "../../../../../graphql/generated/operations";
import type { ToolbarNavigation } from "../../../../../hooks/layouts/use-toolbar-navigation/use-toolbar-navigation.types";
import type { ReactNode } from "react";

const ANCHOR = new Date("2026-03-04T12:00:00.000Z");
const OPENING = { expanded: new Set<string>(), toggle: (): void => {} };
const GROUPING: readonly EventGroupLevelInput[] = [];

function Harness(
  properties: Readonly<{ className?: string; scale: "day" | "week" }>,
): ReactNode {
  const calendar = useLayoutCalendar({
    anchor: ANCHOR,
    compact: false,
    events: [],
    fields: [],
    grouping: GROUPING,
    layout: properties.scale,
    opening: OPENING,
    timeZone: "UTC",
  });

  return (
    <LayoutCalendarWeek
      calendar={calendar}
      {...(properties.className === undefined
        ? {}
        : { className: properties.className })}
      onDateChange={vi.fn<(date: Date) => void>()}
      onNavigationChange={vi.fn<(navigation: ToolbarNavigation) => void>()}
      scale={properties.scale}
    />
  );
}

describe(LayoutCalendarWeek, () => {
  it("applies its class name", () => {
    render(
      <Harness
        className="layout-calendar-week"
        scale="week"
      />,
    );

    expect(screen.getByTestId("layout-calendar-week").className).toBe(
      "layout-calendar-week",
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
