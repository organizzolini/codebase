import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { createRecord } from "../../../../../../../../testing/calendar/calendar-records";

import { CalendarMonthGrid } from "./calendar-month-grid";

import type { DayOpener } from "../../../../../../time-labels/time-label/time-label.types";

const GROUPING = [{ field: "tag:*", tags: ["a"] }];
const MARCH = new Date("2026-03-10T12:00:00Z");

function renderMonth(
  events = [createRecord("a", "2026-03-10T10:00:00Z")],
  onOpenDay?: DayOpener,
): void {
  render(
    <CalendarMonthGrid
      anchor={MARCH}
      events={events}
      groupColors={undefined}
      grouping={GROUPING}
      onOpenDay={onOpenDay}
      timeZone="UTC"
    />,
  );
}

describe(CalendarMonthGrid, () => {
  it("applies its class name", () => {
    render(
      <CalendarMonthGrid
        anchor={MARCH}
        className="calendar-month-grid"
        events={[]}
        groupColors={undefined}
        grouping={GROUPING}
        timeZone="UTC"
      />,
    );

    expect(screen.getByTestId("calendar-month-grid").className).toBe(
      "calendar-month-grid",
    );
  });

  it("draws a cell for every day of the weeks, with no weekday header", () => {
    renderMonth();

    expect(screen.queryAllByRole("columnheader")).toHaveLength(0);
    expect(screen.getAllByTestId("calendar-month-cell")).toHaveLength(35);
    expect(screen.getByRole("grid", { name: "March 2026" })).toBeDefined();
  });

  it("lists the events that run through the whole month once, in a band, and in no day", () => {
    renderMonth([
      createRecord("whole", "2026-02-01T00:00:00Z", "2026-05-01T00:00:00Z"),
    ]);

    const band = screen.getByTestId("calendar-all-month-bar");

    expect(within(band).getByText("March")).toBeDefined();
    expect(within(band).getByTestId("pill-count").textContent).toBe("1");
    expect(
      screen
        .getAllByTestId("calendar-month-cell")
        .every(
          (cell) =>
            cell.querySelector("[data-testid=calendar-group-pill]") === null,
        ),
    ).toBe(true);
  });

  it("opens a band group to its events", () => {
    renderMonth([
      createRecord("whole", "2026-02-01T00:00:00Z", "2026-05-01T00:00:00Z"),
    ]);

    fireEvent.click(screen.getByRole("button", { name: "Aspect, 1 events" }));

    expect(screen.getAllByTestId("calendar-event-pill")).toHaveLength(1);

    fireEvent.click(screen.getByRole("button", { name: "Aspect, 1 events" }));

    expect(screen.queryByTestId("calendar-group-list")).toBeNull();
  });

  it("has no band when no event runs through the whole month", () => {
    renderMonth();

    expect(screen.queryByTestId("calendar-all-month-bar")).toBeNull();
  });

  it("lists an event running through a whole week in that week's bar, and in no day of it", () => {
    renderMonth([
      createRecord("week", "2026-03-08T00:00:00Z", "2026-03-15T00:00:00Z"),
    ]);

    const bars = screen.getAllByTestId("calendar-all-week-bar");

    expect(bars).toHaveLength(1);
    expect(
      within(bars.at(0) ?? document.body).getByText("Week 11"),
    ).toBeDefined();
    expect(screen.queryByTestId("calendar-all-month-bar")).toBeNull();
    expect(
      screen
        .getAllByTestId("calendar-month-cell")
        .every(
          (cell) =>
            cell.querySelector("[data-testid=calendar-group-pill]") === null,
        ),
    ).toBe(true);
  });

  it("puts the All month bar first, and a week's bar above its days", () => {
    renderMonth([
      createRecord("whole", "2026-02-01T00:00:00Z", "2026-05-01T00:00:00Z"),
      createRecord("week", "2026-03-08T00:00:00Z", "2026-03-15T00:00:00Z"),
    ]);

    const month = screen.getByTestId("calendar-all-month-bar");
    const week = screen.getByTestId("calendar-all-week-bar");
    const cell =
      screen.getAllByTestId("calendar-month-cell").at(7) ?? document.body;

    const firstCell =
      screen.getAllByTestId("calendar-month-cell").at(0) ?? document.body;

    expect(
      month.compareDocumentPosition(firstCell) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeGreaterThan(0);
    expect(
      week.compareDocumentPosition(cell) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeGreaterThan(0);
  });

  it("shares the height among the weeks and lets each cell scroll inside itself", () => {
    renderMonth();

    for (const week of document.querySelectorAll(
      "[data-slot=event-calendar-month-week]",
    )) {
      // Equal shares, yet never below the bar and a row's minimum.
      expect(week.className).toContain("flex-1");
      expect(week.className).not.toContain("shrink-0");
      expect(week.className).not.toContain("min-h-0");
    }

    for (const row of document.querySelectorAll(
      "[data-slot=event-calendar-month-row]",
    )) {
      expect(row.className).toContain("min-h-24");
      expect(row.className).toContain("flex-1");
    }

    for (const cell of screen.getAllByTestId("calendar-month-cell")) {
      expect(cell.className).toContain("overflow-y-auto");
    }
  });

  it("starts every bar in the one state, and each bar's button sets only that bar", () => {
    render(
      <CalendarMonthGrid
        anchor={MARCH}
        events={[
          createRecord("whole", "2026-02-01T00:00:00Z", "2026-05-01T00:00:00Z"),
          createRecord("week", "2026-03-08T00:00:00Z", "2026-03-15T00:00:00Z"),
        ]}
        groupColors={undefined}
        grouping={GROUPING}
        mode="contracted"
        timeZone="UTC"
      />,
    );

    const monthBar = screen.getByTestId("calendar-all-month-bar");
    const weekBar = screen.getByTestId("calendar-all-week-bar");

    expect(monthBar.dataset["mode"]).toBe("contracted");
    expect(weekBar.dataset["mode"]).toBe("contracted");

    fireEvent.click(within(weekBar).getByRole("button", { name: /^Week 11/ }));

    expect(weekBar.dataset["mode"]).toBe("grouped");
    expect(monthBar.dataset["mode"]).toBe("contracted");
  });

  it("sets every bar at once from a button's right-click menu", () => {
    render(
      <CalendarMonthGrid
        anchor={MARCH}
        events={[
          createRecord("whole", "2026-02-01T00:00:00Z", "2026-05-01T00:00:00Z"),
          createRecord("week", "2026-03-08T00:00:00Z", "2026-03-15T00:00:00Z"),
        ]}
        groupColors={undefined}
        grouping={GROUPING}
        mode="expanded"
        timeZone="UTC"
      />,
    );

    const monthBar = screen.getByTestId("calendar-all-month-bar");
    const weekBar = screen.getByTestId("calendar-all-week-bar");

    fireEvent.contextMenu(
      within(weekBar).getByRole("button", { name: /^Week 11/ }),
    );
    fireEvent.click(screen.getByRole("menuitem", { name: "Icon" }));

    expect(monthBar.dataset["mode"]).toBe("contracted");
    expect(weekBar.dataset["mode"]).toBe("contracted");
  });

  it("opens a day's week", () => {
    const onOpenDay = vi.fn<DayOpener>();

    renderMonth(undefined, onOpenDay);

    fireEvent.click(
      screen.getByRole("button", { name: "Open the week of 2026-03-12" }),
    );

    expect(onOpenDay).toHaveBeenCalledWith("week", "2026-03-12");
  });
});
