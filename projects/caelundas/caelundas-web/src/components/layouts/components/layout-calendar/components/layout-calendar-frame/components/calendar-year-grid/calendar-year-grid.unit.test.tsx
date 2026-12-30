import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  CalendarGroupsHarness,
  createLoadedGroup,
} from "../../../../../../../../../testing/calendar/calendar-groups";

import { CalendarYearGrid } from "./calendar-year-grid";
import { toYearSpans } from "./calendar-year-grid.utilities";

import type { ReactNode } from "react";

const ANCHOR = new Date("2026-03-10T12:00:00Z");
// The year, H1, Q1, Q2, H2, Q3, Q4: one event through the year, one through H1, one through Q2.
const GROUPS = [
  createLoadedGroup("Aspect", {
    days: { "2026-04": 4, "2026-07": 1 },
    spanCounts: [1, 2, 2, 3, 1, 1, 1],
  }),
];

/**
 * Gives the grid the layout's shared groups.
 */
function GroupsWrapper({
  children,
}: Readonly<{ children: ReactNode }>): ReactNode {
  return (
    <CalendarGroupsHarness
      grouping={{ levels: ["id-Aspect"] }}
      groups={GROUPS}
      spans={toYearSpans(ANCHOR)}
    >
      {children}
    </CalendarGroupsHarness>
  );
}

/** What each group pill in an element says. */
function readPills(element: HTMLElement): (null | string)[] {
  return within(element)
    .queryAllByTestId("calendar-group-pill")
    .map((pill) => pill.ariaLabel);
}

describe(CalendarYearGrid, () => {
  it("applies its class name", () => {
    render(
      <CalendarYearGrid
        anchor={ANCHOR}
        className="calendar-year-grid"
        groupColors={undefined}
        timeZone="UTC"
      />,
      { wrapper: GroupsWrapper },
    );

    expect(screen.getByTestId("calendar-year-grid").className).toBe(
      "calendar-year-grid",
    );
  });

  it("is busy until its year is counted", () => {
    const grid = (
      <CalendarYearGrid
        anchor={ANCHOR}
        groupColors={undefined}
        timeZone="UTC"
      />
    );
    const { unmount } = render(grid, { wrapper: GroupsWrapper });

    expect(screen.getByRole("grid").ariaBusy).toBe("false");

    unmount();
    render(
      <CalendarGroupsHarness
        grouping={{ levels: ["id-Aspect"] }}
        groups={null}
      >
        {grid}
      </CalendarGroupsHarness>,
    );

    expect(screen.getByRole("grid").ariaBusy).toBe("true");
  });

  it("draws the twelve months in four rows of three", () => {
    render(
      <CalendarYearGrid
        anchor={ANCHOR}
        groupColors={undefined}
        timeZone="UTC"
      />,
      {
        wrapper: GroupsWrapper,
      },
    );

    const rows = [
      ...document.querySelectorAll("[data-slot=calendar-year-row]"),
    ].map((row) =>
      [...row.querySelectorAll<HTMLElement>("[data-month]")].map(
        (cell) => cell.dataset["month"],
      ),
    );

    expect(screen.getByRole("grid", { name: "2026" })).toBeDefined();
    expect(rows).toStrictEqual([
      ["2026-01", "2026-02", "2026-03"],
      ["2026-04", "2026-05", "2026-06"],
      ["2026-07", "2026-08", "2026-09"],
      ["2026-10", "2026-11", "2026-12"],
    ]);
  });

  it("shares the height equally among its rows, whose months scroll inside themselves", () => {
    render(
      <CalendarYearGrid
        anchor={ANCHOR}
        groupColors={undefined}
        timeZone="UTC"
      />,
      { wrapper: GroupsWrapper },
    );

    const grid = screen.getByTestId("calendar-year-grid");

    // Wrapped in another box, a row would grow with an open group and share only its own quarter's height.
    for (const row of document.querySelectorAll(
      "[data-slot=calendar-year-row]",
    )) {
      expect(row.parentElement).toBe(grid);
      expect(row.className).toContain("flex-1");
      expect(row.className).toContain("min-h-40");
    }

    for (const cell of screen.getAllByTestId("calendar-year-cell")) {
      expect(cell.className).toContain("overflow-y-auto");
    }
  });

  it("draws each event once, in the widest bar it runs through, and no empty bar", () => {
    render(
      <CalendarYearGrid
        anchor={ANCHOR}
        groupColors={undefined}
        timeZone="UTC"
      />,
      {
        wrapper: GroupsWrapper,
      },
    );

    const drawn = [
      ...document.querySelectorAll<HTMLElement>(
        "[data-testid^=calendar-all-][data-testid$=-bar], [data-month]",
      ),
    ]
      .map((place) => [
        place.dataset["month"] ?? place.ariaLabel,
        readPills(place),
      ])
      .filter(([, pills]) => pills?.length !== 0);

    expect(drawn).toStrictEqual([
      ["2026", ["Aspect, 1 events"]],
      ["H1", ["Aspect, 1 events"]],
      ["Q2", ["Aspect, 1 events"]],
      ["2026-04", ["Aspect, 1 events"]],
    ]);
    expect(screen.queryByLabelText("Q1")).toBeNull();
    expect(screen.queryByLabelText("H2")).toBeNull();
  });

  it("sets every bar from one bar's menu", async () => {
    render(
      <CalendarYearGrid
        anchor={ANCHOR}
        groupColors={undefined}
        timeZone="UTC"
      />,
      {
        wrapper: GroupsWrapper,
      },
    );

    fireEvent.contextMenu(screen.getByRole("button", { name: /^H1:/u }));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Icon" }));

    expect(
      ["year", "half", "quarter"].map(
        (kind) =>
          screen.getByTestId(`calendar-all-${kind}-bar`).dataset["mode"],
      ),
    ).toStrictEqual(["contracted", "contracted", "contracted"]);
  });
});
