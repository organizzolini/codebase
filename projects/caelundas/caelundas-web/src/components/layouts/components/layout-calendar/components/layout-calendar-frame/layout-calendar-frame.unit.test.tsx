import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { LayoutCalendarFrame } from "./layout-calendar-frame";

import type { ToolbarNavigation } from "../../../../hooks/use-layout-toolbar/hooks/use-toolbar-navigation/use-toolbar-navigation.types";
import type { UseLayoutCalendarProperties } from "../../hooks/use-layout-calendar/use-layout-calendar.types";

const ANCHOR = new Date("2026-03-04T12:00:00.000Z");
const OPENING: UseLayoutCalendarProperties["opening"] = {
  expanded: new Set<string>(),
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
        layout="month"
        onDateChange={vi.fn<(date: Date) => void>()}
        onNavigationChange={vi.fn<(navigation: ToolbarNavigation) => void>()}
        opening={OPENING}
        spanning={[]}
        timeZone="UTC"
        tree={null}
      />,
    );

    expect(screen.getByTestId("layout-calendar-frame").className).toBe(
      "layout-calendar-frame",
    );
    expect(screen.getByTestId("layout-calendar-month")).toBeDefined();
  });

  it("renders the week grid for week and day scales", () => {
    render(
      <LayoutCalendarFrame
        anchor={ANCHOR}
        colorOf={undefined}
        compact={false}
        events={[]}
        fields={[]}
        groupColors={undefined}
        layout="week"
        onDateChange={vi.fn<(date: Date) => void>()}
        onNavigationChange={vi.fn<(navigation: ToolbarNavigation) => void>()}
        opening={OPENING}
        spanning={[]}
        timeZone="UTC"
        tree={null}
      />,
    );

    expect(screen.getByTestId("layout-calendar-week")).toBeDefined();
  });
});
