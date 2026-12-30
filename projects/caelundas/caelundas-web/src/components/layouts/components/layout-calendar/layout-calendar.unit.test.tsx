import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { createQueryWrapper } from "../../../../../testing/api/query-client";
import { serveCalendarApi } from "../../../../../testing/calendar/calendar-api/calendar-api";
import { createRecord } from "../../../../../testing/calendar/calendar-records";

import { LayoutCalendar } from "./layout-calendar";

import type { CalendarEventRecord } from "../../../calendar-frame/events-api.types";
import type { GridLayoutName } from "../../../query-bar/hooks/use-layout-parameters/layout-names.types";
import type { DayOpener } from "./layout-calendar.types";
import type { DateRangeNavigation } from "@codebase/presentation";

const GROUPING = { levels: ["id"] };

function renderGrid(
  properties: {
    events?: readonly CalendarEventRecord[];
    layout?: GridLayoutName;
    onAllDayModeChange?: (mode: "contracted" | "expanded" | "grouped") => void;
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
      onAllDayModeChange={properties.onAllDayModeChange}
      onDateChange={vi.fn<(date: Date) => void>()}
      onNavigationChange={onNavigationChange}
      onOpenDay={properties.onOpenDay}
      timeZone="UTC"
      tree={null}
    />,
    { wrapper: createQueryWrapper() },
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
      { wrapper: createQueryWrapper() },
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

  it("steps one day of the week from its heading, until the days' button sets them all", () => {
    const onAllDayModeChange = vi.fn<(mode: string) => void>();

    renderGrid({ layout: "calendar-week", onAllDayModeChange });
    fireEvent.click(
      screen.getByRole("button", { name: /^Wed 4, March 2026: Name/u }),
    );

    expect(onAllDayModeChange).not.toHaveBeenCalled();
    expect(
      screen.getByRole("button", { name: /^Wed 4, March 2026: Card/u }),
    ).toBeDefined();
    expect(
      screen.getByRole("button", { name: /^Thu 5, March 2026: Name/u }),
    ).toBeDefined();

    fireEvent.contextMenu(screen.getByRole("button", { name: /^Mar 1-7: /u }));
    fireEvent.click(screen.getByRole("menuitemradio", { name: "Icon" }));

    expect(onAllDayModeChange).toHaveBeenCalledExactlyOnceWith("contracted");
    // The menu still closing hides the page beneath it.
    expect(
      screen.getAllByRole("button", {
        hidden: true,
        name: /March 2026: Icon/u,
      }),
    ).toHaveLength(7);
  });

  it("steps the day view's one row from its heading", () => {
    const onAllDayModeChange = vi.fn<(mode: string) => void>();

    renderGrid({ layout: "calendar-day", onAllDayModeChange });
    fireEvent.click(
      screen.getByRole("button", { name: /^Wed 4, March 2026: Name/u }),
    );

    expect(onAllDayModeChange).toHaveBeenCalledExactlyOnceWith("expanded");
  });

  it("draws the week's all-day row grouped, with a control that asks for the next state", () => {
    const onAllDayModeChange = vi.fn<(mode: string) => void>();

    renderGrid({
      events: [
        createRecord("long", "2026-03-02T08:00:00Z", "2026-03-06T08:00:00Z"),
      ],
      layout: "calendar-week",
      onAllDayModeChange,
    });

    expect(
      screen.getByTestId("calendar-all-day").matches("[data-mode=grouped]"),
    ).toBe(true);

    fireEvent.click(screen.getByRole("button", { name: /^Mar 1-7: Name/u }));

    expect(onAllDayModeChange).toHaveBeenCalledWith("expanded");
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

  it("merges events of one group that crowd the week into a pill that opens in place", () => {
    renderGrid({
      events: ["00", "02", "05", "07", "10"].map((minute) =>
        createRecord(`at-${minute}`, `2026-03-04T10:${minute}:00Z`),
      ),
      layout: "calendar-week",
    });

    expect(screen.queryAllByTestId("calendar-event-pill")).toHaveLength(0);

    fireEvent.click(screen.getByTestId("calendar-group-pill"));

    expect(screen.getAllByTestId("calendar-event-pill")).toHaveLength(5);
  });

  it("lists each event of an open group block with its own start and end", () => {
    renderGrid({
      events: [
        createRecord("a", "2026-03-04T10:00:00Z", "2026-03-04T11:00:00Z"),
        createRecord("b", "2026-03-04T10:30:00Z", "2026-03-04T12:15:00Z"),
        // Three more side by side with both, so the week is crowded.
        ...["c", "d", "e"].map((id) =>
          createRecord(id, "2026-03-04T10:45:00Z"),
        ),
      ],
      layout: "calendar-week",
    });

    expect(screen.queryByTestId("calendar-group-block-body")).toBeNull();

    fireEvent.click(screen.getByTestId("calendar-group-pill"));

    const body = screen.getByTestId("calendar-group-block-body");

    expect(body.textContent).toContain("10:00 AM – 11:00 AM");
    expect(body.textContent).toContain("10:30 AM – 12:15 PM");
  });
});
