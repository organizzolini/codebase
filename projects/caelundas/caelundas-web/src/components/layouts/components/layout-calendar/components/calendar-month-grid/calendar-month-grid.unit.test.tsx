import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  CalendarGroupsHarness,
  createLoadedGroup,
} from "../../../../../../../testing/calendar/calendar-groups";
import { getMonthGrid } from "../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";

import { CalendarMonthGrid } from "./calendar-month-grid";
import { toMonthSpans } from "./calendar-month-grid.utilities";

import type { DayOpener } from "../time-label/time-label.types";
import type { ReactNode } from "react";

const MARCH = new Date("2026-03-10T12:00:00Z");
const SPANS = toMonthSpans(getMonthGrid(MARCH));
const GROUPING = { levels: ["id"] };
// One event through March, and one through its second week: the month, each week, then the spans reaching April.
const SPAN_COUNTS = [1, 1, 2, 1, 1, 0, 0, 0, 0, 0];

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

  it("draws what the API counted through a week in its bar, through the month in the month's, and leaves a day neither", () => {
    render(
      <CalendarGroupsHarness
        grouping={GROUPING}
        groups={[
          createLoadedGroup("Aspect", {
            days: { "2026-03-10": 2, "2026-03-17": 2 },
            spanCounts: SPAN_COUNTS,
          }),
        ]}
        spans={SPANS}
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
    expect(screen.getAllByTestId("calendar-all-week-bar")).toHaveLength(1);

    // Bars draw both events on the tenth, so its cell has no group; only the month's runs the whole week of the seventeenth.
    const pills = screen
      .getAllByTestId("calendar-month-cell")
      .flatMap((cell) =>
        [...cell.querySelectorAll("[data-testid=calendar-group-pill]")].map(
          (pill) => [cell.dataset["day"], pill.ariaLabel],
        ),
      );

    expect(pills).toStrictEqual([["2026-03-17", "Aspect, 1 events"]]);
  });

  it("draws every bar and day, holding placeholder pills, while the month's counts are unread", () => {
    render(
      <CalendarGroupsHarness
        grouping={GROUPING}
        groups={null}
      >
        <CalendarMonthGrid
          anchor={MARCH}
          groupColors={undefined}
          timeZone="UTC"
        />
      </CalendarGroupsHarness>,
    );

    const counts = [
      ...screen.getAllByRole("row", { name: /^(March|Week \d+)$/ }),
      ...screen.getAllByTestId("calendar-month-cell"),
    ].map(
      (place) => within(place).getByTestId("skeleton-pills").children.length,
    );

    // The month's bar, five weeks' bars, and their days.
    expect(counts).toStrictEqual(Array.from({ length: 1 + 5 + 35 }, () => 3));
    // The grid alone says it is loading, not each place in it.
    expect(screen.getByRole("grid").ariaBusy).toBe("true");
    expect(screen.queryAllByRole("status")).toHaveLength(0);
  });

  it("sets every bar from the menu, a group opened by hand closing with the rest", () => {
    render(
      <CalendarGroupsHarness
        grouping={GROUPING}
        groups={[
          createLoadedGroup("Aspect", {
            events: [],
            spanCounts: SPAN_COUNTS,
          }),
        ]}
        spans={SPANS}
      >
        <CalendarMonthGrid
          anchor={MARCH}
          groupColors={undefined}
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
