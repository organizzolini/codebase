import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { createRouterQueryWrapper } from "../../../../../testing/api/query-client";
import { serveCalendarApi } from "../../../../../testing/calendar/calendar-api/calendar-api";
import { createRecord } from "../../../../../testing/calendar/calendar-records";

import { LayoutCalendar } from "./layout-calendar";

import type { CalendarEventRecord } from "../../../calendar-frame/events-api.types";
import type { GridLayoutName } from "../../../query-bar/hooks/use-layout-parameters/layout-names.types";
import type { DayOpener } from "./layout-calendar.types";
import type { DateRangeNavigation } from "@codebase/presentation";

const GROUPING = { facets: ["id"] };

function renderGrid(
  properties: {
    events?: readonly CalendarEventRecord[];
    layout?: GridLayoutName;
    onOpenDay?: DayOpener;
  } = {},
): { onNavigationChange: (navigation: DateRangeNavigation) => void } {
  const onNavigationChange = vi.fn<(navigation: DateRangeNavigation) => void>();

  render(
    <LayoutCalendar
      anchor={new Date("2026-03-04T12:00:00.000Z")}
      compact={false}
      events={properties.events ?? []}
      grouping={GROUPING}
      layout={properties.layout ?? "calendar-month"}
      onDateChange={vi.fn<(date: Date) => void>()}
      onNavigationChange={onNavigationChange}
      onOpenDay={properties.onOpenDay}
      timeZone="UTC"
      tree={null}
    />,
    { wrapper: createRouterQueryWrapper() },
  );

  return { onNavigationChange };
}

describe(LayoutCalendar, () => {
  beforeEach(() => {
    serveCalendarApi({ events: [] });
  });

  it("applies its class name", () => {
    render(
      <LayoutCalendar
        anchor={new Date("2026-03-01T12:00:00.000Z")}
        className="layout-calendar"
        compact={false}
        events={[]}
        layout="calendar-month"
        onDateChange={vi.fn<(date: Date) => void>()}
        onNavigationChange={vi.fn<(navigation: DateRangeNavigation) => void>()}
        timeZone="America/New_York"
        tree={null}
      />,
      { wrapper: createRouterQueryWrapper() },
    );

    expect(screen.getByTestId("layout-calendar").className).toBe(
      "layout-calendar",
    );
  });

  it("reports the month it shows to the toolbar", () => {
    const { onNavigationChange } = renderGrid();

    expect(onNavigationChange).toHaveBeenCalledWith(
      expect.objectContaining({ title: "March 2026" }),
    );
  });

  it("draws the month with the app's own grouped cells", () => {
    renderGrid({
      events: [createRecord("a", "2026-03-04T10:00:00Z")],
    });

    expect(screen.getByTestId("layout-calendar-month")).toBeDefined();
  });

  it("opens the week from the menu of a month's day", () => {
    const onOpenDay = vi.fn<DayOpener>();

    renderGrid({ onOpenDay });
    fireEvent.contextMenu(screen.getByRole("button", { name: /^Thu 12, /u }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Open week" }));

    expect(onOpenDay).toHaveBeenCalledWith("week", "2026-03-12");
  });

  it("draws a long event's start and end as blocks on their days, with no arrows", () => {
    renderGrid({
      events: [
        createRecord("long", "2026-03-02T08:00:00Z", "2026-03-06T08:00:00Z"),
      ],
      layout: "calendar-week",
    });

    expect(document.querySelector("[data-edge=start]")).not.toBeNull();
    expect(document.querySelector("[data-edge=end]")).not.toBeNull();
    expect(document.body.textContent).not.toMatch(/[«»]/u);
  });

  it("draws every event of a crowd in the week, and no group in their place", () => {
    renderGrid({
      events: ["00", "02", "05", "07", "10"].map((minute) =>
        createRecord(`at-${minute}`, `2026-03-04T10:${minute}:00Z`),
      ),
      layout: "calendar-week",
    });

    expect(screen.getAllByTestId("calendar-event-pill")).toHaveLength(5);
    expect(screen.queryByTestId("calendar-group-pill")).toBeNull();
  });
});
