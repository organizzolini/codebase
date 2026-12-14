import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  CalendarGroupsHarness,
  createLoadedGroup,
} from "../../../../../../../../testing/calendar/calendar-groups";
import { createRecord } from "../../../../../../../../testing/calendar/calendar-records";

import { CalendarMonthGrid } from "./calendar-month-grid";

import type { DayOpener } from "../../../../../../time-labels/time-label/time-label.types";

const MARCH = new Date("2026-03-10T12:00:00Z");

function renderMonth(onOpenDay?: DayOpener): void {
  render(
    <CalendarGroupsHarness groups={[]}>
      <CalendarMonthGrid
        anchor={MARCH}
        groupColors={undefined}
        onOpenDay={onOpenDay}
        timeZone="UTC"
      />
    </CalendarGroupsHarness>,
  );
}

describe(CalendarMonthGrid, () => {
  it("applies its class name", () => {
    render(
      <CalendarGroupsHarness groups={[]}>
        <CalendarMonthGrid
          anchor={MARCH}
          className="calendar-month-grid"
          groupColors={undefined}
          timeZone="UTC"
        />
      </CalendarGroupsHarness>,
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

  it("shares the height among the weeks and lets each cell scroll inside itself", () => {
    renderMonth();

    for (const week of document.querySelectorAll(
      "[data-slot=event-calendar-month-week]",
    )) {
      // Equal shares, yet never below a row's minimum.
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

  it("opens a day's week", () => {
    const onOpenDay = vi.fn<DayOpener>();

    renderMonth(onOpenDay);

    fireEvent.click(
      screen.getByRole("button", { name: "Open the week of 2026-03-12" }),
    );

    expect(onOpenDay).toHaveBeenCalledWith("week", "2026-03-12");
  });

  it("draws a loaded event that runs through a week in its week's bar, and one through the month in the month's", () => {
    render(
      <CalendarGroupsHarness
        grouping={[{ field: "tag:*", tags: ["a"] }]}
        groups={[
          createLoadedGroup("id-Aspect", {
            days: { "2026-03-10": 2 },
            events: [
              createRecord(
                "week",
                "2026-03-08T00:00:00Z",
                "2026-03-14T23:00:00Z",
              ),
              createRecord(
                "month",
                "2026-03-01T00:00:00Z",
                "2026-03-31T23:00:00Z",
              ),
            ],
          }),
        ]}
        open={["/0:id-Aspect"]}
      >
        <CalendarMonthGrid
          anchor={MARCH}
          groupColors={undefined}
          mode="expanded"
          timeZone="UTC"
        />
      </CalendarGroupsHarness>,
    );

    expect(screen.getByTestId("calendar-all-month-bar").dataset["mode"]).toBe(
      "expanded",
    );
    expect(
      screen.getAllByTestId("calendar-all-week-bar").length,
    ).toBeGreaterThan(0);
    // Both events are drawn by bars, so the day cell draws no pill for the group.
    expect(
      screen
        .getAllByTestId("calendar-month-cell")
        .flatMap((cell) => [
          ...cell.querySelectorAll("[data-testid=calendar-event-pill]"),
        ]),
    ).toHaveLength(0);
  });
});
