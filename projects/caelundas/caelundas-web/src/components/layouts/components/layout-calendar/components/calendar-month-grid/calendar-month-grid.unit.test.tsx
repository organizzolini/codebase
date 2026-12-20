import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  CalendarGroupsHarness,
  createLoadedGroup,
} from "../../../../../../../testing/calendar/calendar-groups";
import { createRecord } from "../../../../../../../testing/calendar/calendar-records";

import { CalendarMonthGrid } from "./calendar-month-grid";

import type { DayOpener } from "../time-label/time-label.types";
import type { ReactNode } from "react";

const MARCH = new Date("2026-03-10T12:00:00Z");

/**
 * Gives the grid the layout's shared groups.
 */
function GroupsWrapper({
  children,
}: Readonly<{ children: ReactNode }>): ReactNode {
  return <CalendarGroupsHarness groups={[]}>{children}</CalendarGroupsHarness>;
}

function renderMonth(onOpenDay?: DayOpener): void {
  render(
    <CalendarGroupsHarness groups={[]}>
      <CalendarMonthGrid
        anchor={MARCH}
        groupColors={undefined}
        onOpenDay={onOpenDay}
        spanning={[]}
        timeZone="UTC"
      />
    </CalendarGroupsHarness>,
  );
}

describe(CalendarMonthGrid, () => {
  it("applies its class name", () => {
    render(
      <CalendarMonthGrid
        anchor={MARCH}
        className="calendar-month-grid"
        groupColors={undefined}
        spanning={[]}
        timeZone="UTC"
      />,
      { wrapper: GroupsWrapper },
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

  it("draws an event through a week in its week's bar, and one through the month in the month's, with every group closed", () => {
    render(
      <CalendarGroupsHarness
        grouping={[{ field: "tag:*", tags: ["id-Aspect", "id-Sign"] }]}
        groups={[
          createLoadedGroup("id-Aspect", {
            days: { "2026-03-10": 2, "2026-03-17": 2 },
          }),
        ]}
      >
        <CalendarMonthGrid
          anchor={MARCH}
          groupColors={undefined}
          mode="expanded"
          spanning={[
            createRecord(
              "week",
              "2026-03-08T00:00:00Z",
              "2026-03-17T23:00:00Z",
            ),
            createRecord(
              "month",
              "2026-03-01T00:00:00Z",
              "2026-03-31T23:00:00Z",
            ),
          ]}
          timeZone="UTC"
        />
      </CalendarGroupsHarness>,
    );

    expect(screen.getByTestId("calendar-all-month-bar").dataset["mode"]).toBe(
      "expanded",
    );
    expect(screen.getAllByTestId("calendar-all-week-bar")).toHaveLength(1);

    // Bars draw both events on the tenth, so its cell has no group; only the month's runs the whole week of the seventeenth.
    const pills = screen
      .getAllByTestId("calendar-month-cell")
      .flatMap((cell) =>
        [...cell.querySelectorAll("[data-testid=calendar-group-pill]")].map(
          (pill) => [cell.dataset["day"], pill.ariaLabel],
        ),
      );

    expect(pills).toStrictEqual([["2026-03-17", "id-Aspect, 1 events"]]);
  });

  it("sets every bar from the menu, a group opened by hand closing with the rest", () => {
    render(
      <CalendarGroupsHarness
        grouping={[{ field: "tag:*", tags: ["id-Aspect", "id-Sign"] }]}
        groups={[]}
      >
        <CalendarMonthGrid
          anchor={MARCH}
          groupColors={undefined}
          spanning={[
            createRecord(
              "week",
              "2026-03-08T00:00:00Z",
              "2026-03-17T23:00:00Z",
            ),
            createRecord(
              "month",
              "2026-03-01T00:00:00Z",
              "2026-03-31T23:00:00Z",
            ),
          ]}
          timeZone="UTC"
        />
      </CalendarGroupsHarness>,
    );

    const read = (): (null | string)[] =>
      screen
        .getAllByRole("button", { name: "Aspect, 1 events" })
        .map((pill) => pill.getAttribute("aria-expanded"));
    const setAllTo = (name: string): void => {
      fireEvent.contextMenu(screen.getByRole("button", { name: /^March: /u }));
      fireEvent.click(screen.getByRole("menuitem", { name }));
    };

    fireEvent.click(
      screen.getAllByRole("button", { name: "Aspect, 1 events" })[0] as Element,
    );

    expect(read()).toStrictEqual(["true", "false"]);

    setAllTo("Name");

    expect(read()).toStrictEqual(["false", "false"]);

    setAllTo("Card");

    expect(read()).toStrictEqual(["true", "true"]);
  });
});
