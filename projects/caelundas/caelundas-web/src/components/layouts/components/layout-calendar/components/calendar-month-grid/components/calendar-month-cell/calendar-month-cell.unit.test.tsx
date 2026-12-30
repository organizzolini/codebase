import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  CalendarGroupsHarness,
  createLoadedGroup,
} from "../../../../../../../../../testing/calendar/calendar-groups";
import { createRecord } from "../../../../../../../../../testing/calendar/calendar-records";

import { CalendarMonthCell } from "./calendar-month-cell";

import type {
  LevelsGrouping,
  LoadedGroup,
} from "../../../../../../../calendar-frame/events-api.types";
import type { DayOpener } from "../../../time-label/time-label.types";
import type { ReactNode } from "react";

const DAY = "2026-03-10";
const NOON = "2026-03-10T10:00:00Z";
const GROUPS = [
  createLoadedGroup("Aspect", {
    days: { "2026-03-11": 4, [DAY]: 2 },
    events: [createRecord("a", NOON), createRecord("b", NOON)],
  }),
  createLoadedGroup("Sign", { days: { [DAY]: 1 } }),
  createLoadedGroup("Body", { days: { "2026-03-11": 3 } }),
];

const WEEK = { first: "2026-03-08", last: "2026-03-14" };

/**
 * Gives the cell the layout's shared groups.
 */
function GroupsWrapper({
  children,
}: Readonly<{ children: ReactNode }>): ReactNode {
  return <CalendarGroupsHarness groups={[]}>{children}</CalendarGroupsHarness>;
}

function renderCell(
  properties: Partial<{ isOutside: boolean; isToday: boolean }> & {
    grouping?: LevelsGrouping;
    groups?: null | readonly LoadedGroup[];
    onOpenDay?: DayOpener | undefined;
    open?: readonly string[];
  } = {},
): void {
  render(
    <CalendarGroupsHarness
      grouping={properties.grouping ?? { levels: [] }}
      groups={properties.groups === undefined ? GROUPS : properties.groups}
      open={properties.open ?? []}
    >
      <CalendarMonthCell
        day={DAY}
        groupColors={undefined}
        isOutside={properties.isOutside ?? false}
        isToday={properties.isToday ?? false}
        onOpenDay={properties.onOpenDay}
        timeZone="UTC"
        week={WEEK}
      />
    </CalendarGroupsHarness>,
  );
}

describe(CalendarMonthCell, () => {
  it("applies its class name", () => {
    render(
      <CalendarMonthCell
        className="calendar-month-cell"
        day={DAY}
        groupColors={undefined}
        isOutside={false}
        isToday={false}
        timeZone="UTC"
        week={WEEK}
      />,
      { wrapper: GroupsWrapper },
    );

    expect(screen.getByTestId("calendar-month-cell").className).toBe(
      "calendar-month-cell",
    );
  });

  it("shows the day's number and the groups with events that day, with their counts that day", () => {
    renderCell();

    expect(screen.getByTestId("calendar-day-name").textContent).toBe("Tue 10");
    expect(
      screen.getAllByTestId("pill-count").map((count) => count.textContent),
    ).toStrictEqual(["2", "1"]);
    expect(
      screen.getAllByRole("button").map((button) => button.ariaLabel),
    ).toStrictEqual(["Aspect, 2 events", "Sign, 1 events"]);
  });

  it("draws placeholders under its number while the groups load", () => {
    renderCell({ grouping: { levels: ["body"] }, groups: null });

    expect(screen.getByTestId("calendar-day-name").textContent).toBe("Tue 10");
    expect(screen.getByTestId("skeleton-pills").children).toHaveLength(3);
    expect(screen.queryAllByTestId("calendar-group-pill")).toHaveLength(0);
  });

  it("opens a group in place from the shared open state, listing its events that day", () => {
    renderCell({ open: ["/0:Aspect"] });

    expect(screen.getAllByTestId("calendar-event-pill")).toHaveLength(2);

    fireEvent.click(screen.getByRole("button", { name: "Aspect, 2 events" }));

    expect(screen.queryAllByTestId("calendar-event-pill")).toHaveLength(0);
  });

  it("opens the week from the number alone, not from the cell, a group or its events", () => {
    const onOpenDay = vi.fn<DayOpener>();

    renderCell({ onOpenDay });

    fireEvent.click(screen.getByTestId("calendar-month-cell"));
    fireEvent.click(screen.getByRole("button", { name: "Aspect, 2 events" }));
    fireEvent.click(screen.getByTestId("calendar-group-list"));

    expect(onOpenDay).not.toHaveBeenCalled();

    fireEvent.click(
      screen.getByRole("button", { name: "Open the week of 2026-03-10" }),
    );

    expect(onOpenDay).toHaveBeenCalledExactlyOnceWith("week", "2026-03-10");
  });

  it("is plain without a way to open a day", () => {
    renderCell({ isOutside: true, isToday: true });

    expect(screen.queryByTestId("calendar-month-cell-area")).toBeNull();
    expect(
      screen.getByTestId("calendar-month-cell").matches("[data-today=true]"),
    ).toBe(true);
  });

  it("dims a day outside the month through its marker", () => {
    renderCell({ isOutside: true });

    const cell = screen.getByTestId("calendar-month-cell");

    expect(cell.dataset["outside"]).toBe("true");
    expect(cell.className).toContain("data-outside:opacity-60");
  });

  it("puts the groups past its cap behind +N more groups", () => {
    const many = Array.from({ length: 12 }, (_, index) =>
      createLoadedGroup(`Root${String(index).padStart(2, "0")}`, {
        days: { [DAY]: 1 },
      }),
    );

    renderCell({ groups: many });

    expect(screen.getAllByTestId("calendar-group-pill")).toHaveLength(10);
    expect(screen.queryByText("Root10")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "+2 more groups" }));

    expect(screen.getByText("Root10")).toBeDefined();
    expect(screen.getByText("Root11")).toBeDefined();
  });
});
