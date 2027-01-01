import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { createRouterQueryWrapper } from "../../../../../../../testing/api/query-client";

import { LayoutCalendarFrame } from "./layout-calendar-frame";

import type { UseLayoutCalendarProperties } from "../../hooks/use-layout-calendar/use-layout-calendar.types";
import type { DateRangeNavigation } from "@codebase/presentation";

const ANCHOR = new Date("2026-03-04T12:00:00.000Z");
const NEAR = {
  days: ["2026-02-22", "2026-03-14"],
  events: [],
  pending: new Set<string>(),
} as const;
const OPENING: UseLayoutCalendarProperties["opening"] = {
  expanded: new Set<string>(),
  groups: null,
  toggle: (): void => {},
};

describe(LayoutCalendarFrame, () => {
  it("applies its class name", () => {
    render(
      <LayoutCalendarFrame
        anchor={ANCHOR}
        className="layout-calendar-frame"
        colorOf={undefined}
        compact={false}
        events={[]}
        fields={[]}
        groupColors={undefined}
        layout="calendar-month"
        near={NEAR}
        onDateChange={vi.fn<(date: Date) => void>()}
        onNavigationChange={vi.fn<(navigation: DateRangeNavigation) => void>()}
        opening={OPENING}
        timeZone="UTC"
        tree={null}
      />,
      { wrapper: createRouterQueryWrapper() },
    );

    expect(screen.getByTestId("layout-calendar-frame").className).toBe(
      "layout-calendar-frame",
    );
    expect(screen.getByTestId("layout-calendar-month")).toBeDefined();
  });

  it.each([
    ["calendar-week", "layout-calendar-week"],
    ["calendar-day", "layout-calendar-week"],
    ["calendar-year", "layout-calendar-year"],
  ] as const)("renders the grid of the %s layout", (layout, grid) => {
    render(
      <LayoutCalendarFrame
        anchor={ANCHOR}
        colorOf={undefined}
        compact={false}
        events={[]}
        fields={[]}
        groupColors={undefined}
        layout={layout}
        near={NEAR}
        onDateChange={vi.fn<(date: Date) => void>()}
        onNavigationChange={vi.fn<(navigation: DateRangeNavigation) => void>()}
        opening={OPENING}
        timeZone="UTC"
        tree={null}
      />,
      { wrapper: createRouterQueryWrapper() },
    );

    expect(screen.getByTestId(grid)).toBeDefined();
  });
});
