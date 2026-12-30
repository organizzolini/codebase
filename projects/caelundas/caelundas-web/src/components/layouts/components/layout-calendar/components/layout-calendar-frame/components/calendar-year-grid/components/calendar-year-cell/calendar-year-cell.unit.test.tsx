import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  CalendarGroupsHarness,
  createLoadedGroup,
} from "../../../../../../../../../../../testing/calendar/calendar-groups";

import { CalendarYearCell } from "./calendar-year-cell";

import type { DayOpener } from "../../../../../../layout-calendar.types";
import type { AllDayMode } from "../../../../../calendar-all-day/calendar-all-day.types";
import type { ReactNode } from "react";

const QUARTER = { first: "2026-01-01", last: "2026-03-31" };
const GROUPS = [
  createLoadedGroup("Aspect", { days: { "2026-03": 3 }, spanCounts: [1] }),
  createLoadedGroup("Sign", { days: { "2026-03": 1 }, spanCounts: [1] }),
  createLoadedGroup("Body", { days: { "2026-02": 5 }, spanCounts: [0] }),
];

/**
 * Gives the cell the layout's shared groups.
 */
function GroupsWrapper({
  children,
}: Readonly<{ children: ReactNode }>): ReactNode {
  return (
    <CalendarGroupsHarness
      groups={GROUPS}
      spans={[QUARTER]}
    >
      {children}
    </CalendarGroupsHarness>
  );
}

function renderCell(
  properties: Partial<{
    isCurrent: boolean;
    mode: AllDayMode;
    onModeChange: (mode: AllDayMode) => void;
    onOpenDay: DayOpener;
  }> = {},
): void {
  render(
    <CalendarYearCell
      groupColors={undefined}
      isCurrent={properties.isCurrent ?? false}
      mode={properties.mode ?? "grouped"}
      month="2026-03"
      onModeChange={properties.onModeChange ?? (() => {})}
      onOpenDay={properties.onOpenDay}
      quarter={QUARTER}
      timeZone="UTC"
    />,
    { wrapper: GroupsWrapper },
  );
}

describe(CalendarYearCell, () => {
  it("applies its class name", () => {
    render(
      <CalendarYearCell
        className="calendar-year-cell"
        groupColors={undefined}
        isCurrent={false}
        mode="grouped"
        month="2026-03"
        onModeChange={() => {}}
        quarter={QUARTER}
        timeZone="UTC"
      />,
      { wrapper: GroupsWrapper },
    );

    expect(screen.getByTestId("calendar-year-cell").className).toBe(
      "calendar-year-cell",
    );
  });

  it("names its month over the groups the quarter's bar leaves it", () => {
    renderCell();

    expect(screen.getByText("March")).toBeDefined();
    expect(
      screen
        .getAllByTestId("calendar-group-pill")
        .map((pill) => pill.ariaLabel),
    ).toStrictEqual(["Aspect, 2 events"]);
  });

  it("steps its state from its name, and opens its first day from the menu", () => {
    const onModeChange = vi.fn<(mode: AllDayMode) => void>();
    const onOpenDay = vi.fn<DayOpener>();

    renderCell({ onModeChange, onOpenDay });

    const name = screen.getByRole("button", { name: /^March 2026: Name/u });

    fireEvent.click(name);

    expect(onModeChange).toHaveBeenCalledExactlyOnceWith("expanded");

    fireEvent.contextMenu(name);
    fireEvent.click(screen.getByRole("menuitem", { name: "Open month" }));

    expect(onOpenDay).toHaveBeenCalledExactlyOnceWith("month", "2026-03-01");
  });

  it("draws its groups as one row of icons in Icon", () => {
    renderCell({ mode: "contracted" });

    expect(screen.getByTestId("calendar-all-day-icons")).toBeDefined();
  });

  it("marks the month holding today", () => {
    renderCell({ isCurrent: true });

    expect(screen.getByTestId("calendar-year-cell").dataset["today"]).toBe(
      "true",
    );
    expect(
      screen.getByRole("button", { name: /^March 2026/u }).className,
    ).toContain("bg-primary");
  });
});
