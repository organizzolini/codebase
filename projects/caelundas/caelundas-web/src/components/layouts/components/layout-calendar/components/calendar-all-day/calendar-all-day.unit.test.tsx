import { fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import {
  CalendarGroupsHarness,
  createLoadedGroup,
} from "../../../../../../../testing/calendar/calendar-groups";
import { createRecord } from "../../../../../../../testing/calendar/calendar-records";

import { CalendarAllDay } from "./calendar-all-day";

import type {
  LevelsGrouping,
  LoadedGroup,
} from "../../../../../calendar-frame/events-api.types";
import type { DayOpener } from "../../layout-calendar.types";
import type { AllDayMode } from "./calendar-all-day.types";
import type { ReactNode } from "react";

const DAY = new Date("2026-03-03T00:00:00Z");
const NEXT = new Date("2026-03-04T00:00:00Z");
// The spans of 3 and 4 March, the days the groups below were counted for, then of both together.
const SPANS = [
  { first: "2026-03-02", last: "2026-03-04" },
  { first: "2026-03-03", last: "2026-03-05" },
  { first: "2026-03-02", last: "2026-03-05" },
];

const FLAT = { levels: ["id"] };

/** A group of one event running through both days, read unless said otherwise. */
function group(
  label: string,
  options: Readonly<{
    children?: LoadedGroup[];
    level?: number;
    spanCounts?: number[];
  }> = {},
): LoadedGroup {
  return createLoadedGroup(label, {
    events:
      options.children === undefined
        ? [createRecord(label, "2026-03-01T00:00:00Z", "2026-03-06T00:00:00Z")]
        : null,
    spanCounts: [1, 1],
    ...options,
  });
}

const GROUPS = [group("Aspect"), group("Sign")];
// One event runs through both days and another through the first alone.
const SHARED = [
  createLoadedGroup("Aspect", { spanCounts: [2, 1, 1] }),
  createLoadedGroup("Sign", { spanCounts: [1, 1, 1] }),
];
const NESTED = [
  group("Aspect", {
    children: [group("Fire", { level: 1 }), group("Earth", { level: 1 })],
    spanCounts: [2, 2],
  }),
];

/**
 * Gives the row the layout's shared groups.
 */
function CalendarGroupsWrapper({
  children,
}: Readonly<{ children: ReactNode }>): ReactNode {
  return (
    <CalendarGroupsHarness
      grouping={{ levels: [] }}
      groups={[]}
    >
      {children}
    </CalendarGroupsHarness>
  );
}

function opened(name: string): (null | string)[] {
  return screen
    .getAllByRole("button", { name })
    .map((button) => button.getAttribute("aria-expanded"));
}

/** How many placeholders each column draws. */
function readPlaceholders(): (number | undefined)[] {
  return [
    ...document.querySelectorAll<HTMLElement>(
      '[data-slot="event-calendar-all-day-cell"]',
    ),
  ].map(
    (cell) =>
      within(cell).queryByTestId("layout-group-placeholder")?.children.length,
  );
}

function renderAllDay(
  mode: AllDayMode,
  onModeChange = vi.fn<(mode: AllDayMode) => void>(),
): void {
  render(ui({ mode, onModeChange }));
}

function renderNested(mode: AllDayMode): void {
  render(ui({ groups: NESTED, mode }));
}

/** The row keeping the state its button sets, as the link does. */
function Stepped({ days = [DAY] }: Readonly<{ days?: Date[] }>): ReactNode {
  const [mode, setMode] = useState<AllDayMode>("grouped");

  return ui({
    days,
    groups: days.length > 1 ? SHARED : GROUPS,
    mode,
    onModeChange: setMode,
  });
}

/** The all-day row under the layout's shared groups, which it opens through. */
function ui(
  properties: Readonly<{
    days?: readonly Date[];
    getDayMode?: (day: string) => AllDayMode;
    grouping?: LevelsGrouping;
    groups?: null | readonly LoadedGroup[];
    mode: AllDayMode;
    onModeChange?: (mode: AllDayMode) => void;
    onOpenDay?: DayOpener;
  }>,
): ReactNode {
  const { grouping = FLAT, groups = GROUPS } = properties;

  return (
    <CalendarGroupsHarness
      grouping={grouping}
      groups={groups}
      spans={SPANS}
    >
      <CalendarAllDay
        days={properties.days ?? [DAY]}
        getDayMode={properties.getDayMode ?? (() => properties.mode)}
        groupColors={undefined}
        mode={properties.mode}
        onModeChange={properties.onModeChange ?? (() => {})}
        onOpenDay={properties.onOpenDay}
        timeZone="UTC"
      />
    </CalendarGroupsHarness>
  );
}

describe(CalendarAllDay, () => {
  it("applies its class name", () => {
    render(
      <CalendarAllDay
        className="calendar-all-day"
        days={[DAY]}
        getDayMode={() => "grouped"}
        groupColors={undefined}
        mode="grouped"
        onModeChange={vi.fn<(mode: AllDayMode) => void>()}
        timeZone="UTC"
      />,
      { wrapper: CalendarGroupsWrapper },
    );

    expect(screen.getByTestId("calendar-all-day").className).toBe(
      "calendar-all-day",
    );
  });

  it("keeps every column's width equal, the last one's border transparent", () => {
    render(ui({ days: [DAY, NEXT], groups: [], mode: "grouped" }));

    const cells = document.querySelectorAll(
      '[data-slot="event-calendar-all-day-cell"]',
    );

    expect(cells[1]?.className).toContain("last:border-e-transparent");
    expect(cells[1]?.className).not.toContain("border-e-0");
  });

  it("groups the day's events, each group closed", () => {
    renderAllDay("grouped");

    expect(screen.getAllByTestId("calendar-group-pill")).toHaveLength(2);
    expect(screen.queryByTestId("calendar-group-list")).toBeNull();
  });

  it("draws in each column the groups counted for its day alone", () => {
    render(
      ui({
        days: [DAY, NEXT],
        groups: [
          createLoadedGroup("Aspect", { spanCounts: [2, 0] }),
          createLoadedGroup("Sign", { spanCounts: [0, 3] }),
        ],
        mode: "grouped",
      }),
    );

    expect(
      screen
        .getAllByTestId("calendar-group-pill")
        .map((pill) => pill.ariaLabel),
    ).toStrictEqual(["Aspect, 2 events", "Sign, 3 events"]);
  });

  it("lists only the events running through the column's day", () => {
    const events = [
      createRecord("kept", "2026-03-02T18:00:00Z", "2026-03-04T06:00:00Z"),
      // Its last day is the column's own.
      createRecord("left", "2026-03-02T18:00:00Z", "2026-03-03T23:00:00Z"),
    ];

    render(
      ui({
        groups: [createLoadedGroup("Aspect", { events, spanCounts: [1, 0] })],
        mode: "expanded",
      }),
    );

    expect(screen.getAllByTestId("calendar-event-pill")).toHaveLength(1);
    expect(screen.getByTestId("calendar-event-pill").textContent).toContain(
      "kept",
    );
  });

  it("draws an opened group's one child placeholder until its events are read", () => {
    render(
      ui({
        groups: [createLoadedGroup("Aspect", { spanCounts: [2, 0] })],
        mode: "grouped",
      }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Aspect, 2 events" }));

    expect(readPlaceholders()).toStrictEqual([1]);
  });

  it.each(["contracted", "grouped", "expanded"] as const)(
    "draws three placeholders in each column while the groups first load, when %s",
    (mode) => {
      render(ui({ days: [DAY, NEXT], groups: null, mode }));

      expect(readPlaceholders()).toStrictEqual([3, 3]);
    },
  );

  it("draws placeholders for a day the groups read did not count", () => {
    render(ui({ days: [new Date("2026-03-05T00:00:00Z")], mode: "grouped" }));

    expect(readPlaceholders()).toStrictEqual([3]);
  });

  it("draws nothing to wait for with no grouping", () => {
    render(ui({ grouping: { levels: [] }, groups: null, mode: "grouped" }));

    expect(readPlaceholders()).toStrictEqual([undefined]);
  });

  it("opens a group in place and closes it again", () => {
    renderAllDay("grouped");

    const pill = screen.getByRole("button", { name: "Aspect, 1 events" });

    fireEvent.click(pill);

    expect(pill.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getAllByTestId("calendar-event-pill")).toHaveLength(1);

    fireEvent.click(pill);

    expect(screen.queryByTestId("calendar-group-list")).toBeNull();
  });

  it("opens every group as a card of its events when expanded, each closing from its header", () => {
    renderAllDay("expanded");

    expect(screen.getAllByTestId("calendar-event-pill")).toHaveLength(2);

    const [header] = screen.getAllByRole("button", { name: /events$/u });

    expect(header?.getAttribute("aria-expanded")).toBe("true");

    if (header !== undefined) {
      fireEvent.click(header);
    }

    expect(screen.getAllByTestId("calendar-event-pill")).toHaveLength(1);
  });

  it("is one slim row of counts when contracted", () => {
    renderAllDay("contracted");

    expect(screen.getAllByTestId("pill-count")).toHaveLength(2);
    expect(screen.queryByTestId("calendar-group-list")).toBeNull();
  });

  it("steps to the next state on a click", () => {
    const onModeChange = vi.fn<(mode: AllDayMode) => void>();

    renderAllDay("grouped", onModeChange);

    const control = screen.getByRole("button", {
      name: "Mar 3: Name. Click for Card. Right-click to choose.",
    });

    fireEvent.click(control);

    expect(onModeChange).toHaveBeenCalledWith("expanded");
  });

  it("is one button of the state the row is in, saying what a click and a right click do", () => {
    renderAllDay("expanded");

    const control = screen.getByTestId("calendar-all-day-control");

    expect(control.textContent).toBe("Mar 3");
    expect(screen.queryByText("Name")).toBeNull();
    expect(
      screen.getByRole("button", {
        name: "Mar 3: Card. Click for Icon. Right-click to choose.",
      }),
    ).toBeDefined();
  });

  it("lists the three states on a right click, the current one checked, to pick one directly", () => {
    const onModeChange = vi.fn<(mode: AllDayMode) => void>();

    renderAllDay("grouped", onModeChange);
    fireEvent.contextMenu(
      screen.getByRole("button", { name: /^Mar 3: Name/u }),
    );

    const items = screen.getAllByRole("menuitemradio");

    expect(items.map((item) => item.textContent)).toStrictEqual([
      "Icon",
      "Name",
      "Card",
    ]);
    expect(items[1]?.getAttribute("aria-checked")).toBe("true");

    fireEvent.click(items[2] as Element);

    expect(onModeChange).toHaveBeenCalledWith("expanded");
  });

  it("opens one level of a pill's group, as the Name state does, its subgroups closed", () => {
    renderNested("contracted");
    fireEvent.click(
      screen.getAllByRole("button", { name: "Aspect, 2 events" })[0] as Element,
    );

    expect(screen.getAllByTestId("calendar-group-card")).toHaveLength(3);
    expect(screen.queryAllByTestId("calendar-event-pill")).toHaveLength(0);
  });

  it("opens the group of a slim row's pill that is clicked in place, the row staying Icon and the other groups pills", () => {
    const onModeChange = vi.fn<(mode: AllDayMode) => void>();

    renderAllDay("contracted", onModeChange);
    fireEvent.click(screen.getByRole("button", { name: "Aspect, 1 events" }));

    expect(onModeChange).not.toHaveBeenCalled();
    expect(screen.getAllByTestId("calendar-event-pill")).toHaveLength(1);
    expect(
      screen.getByRole("button", { name: "Sign, 1 events" }),
    ).toBeDefined();
    expect(
      screen
        .getAllByRole("button", { name: "Aspect, 1 events" })[0]
        ?.getAttribute("aria-expanded"),
    ).toBe("true");
  });

  it("closes an opened group from its header, back to a pill in the row", () => {
    renderAllDay("contracted");
    fireEvent.click(screen.getByRole("button", { name: "Aspect, 1 events" }));
    fireEvent.click(screen.getByRole("button", { name: "Aspect, 1 events" }));

    expect(screen.queryAllByTestId("calendar-event-pill")).toHaveLength(0);
  });

  it("ends a slim row too narrow for its pills with a +N button listing the rest, each opening its group in place", () => {
    const onModeChange = vi.fn<(mode: AllDayMode) => void>();

    const offset = vi
      .spyOn(HTMLElement.prototype, "offsetWidth", "get")
      .mockReturnValue(40);
    const client = vi
      .spyOn(HTMLElement.prototype, "clientWidth", "get")
      .mockReturnValue(70);

    try {
      renderAllDay("contracted", onModeChange);

      const more = screen.getByTestId("calendar-all-day-more");

      expect(more.textContent).toBe("+2");

      fireEvent.click(more);
      fireEvent.click(screen.getByRole("button", { name: "Aspect, 1 events" }));

      expect(onModeChange).not.toHaveBeenCalled();
      expect(screen.getAllByTestId("calendar-event-pill")).toHaveLength(1);
    } finally {
      offset.mockRestore();
      client.mockRestore();
    }
  });

  it("offers no +N button when every pill fits", () => {
    renderAllDay("contracted");

    expect(screen.queryByTestId("calendar-all-day-more")).toBeNull();
  });

  it("opens every group on Card, and closes them all on the next state, one opened by hand too", () => {
    render(<Stepped />);

    fireEvent.click(screen.getByRole("button", { name: "Sign, 1 events" }));
    fireEvent.click(screen.getByRole("button", { name: /^Mar 3: Name/u }));

    expect(opened("Aspect, 1 events")).toStrictEqual(["true"]);
    expect(opened("Sign, 1 events")).toStrictEqual(["true"]);

    fireEvent.click(screen.getByRole("button", { name: /^Mar 3: Card/u }));

    expect(opened("Aspect, 1 events")).toStrictEqual([null]);
    expect(opened("Sign, 1 events")).toStrictEqual([null]);
  });

  it("opens a group on one day alone, the same group closed on the next", () => {
    render(ui({ days: [DAY, NEXT], mode: "grouped" }));
    fireEvent.click(
      screen.getAllByRole("button", { name: "Aspect, 1 events" })[0] as Element,
    );

    expect(opened("Aspect, 1 events")).toStrictEqual(["true", "false"]);
  });

  it("draws a day in its own state and the rest in the row's, both buttons opening the first day", () => {
    const onOpenDay = vi.fn<DayOpener>();

    render(
      ui({
        days: [DAY, NEXT],
        getDayMode: (day) => (day === "2026-03-03" ? "contracted" : "grouped"),
        groups: SHARED,
        mode: "grouped",
        onOpenDay,
      }),
    );

    expect(screen.getAllByTestId("calendar-all-day-icons")).toHaveLength(1);

    for (const name of [/^W10: /u, /^Mar 3-4: /u]) {
      fireEvent.contextMenu(screen.getByRole("button", { name }));
      fireEvent.click(screen.getByRole("menuitem", { name: "Open day" }));
    }

    expect(onOpenDay.mock.calls).toStrictEqual([
      ["day", "2026-03-03"],
      ["day", "2026-03-03"],
    ]);
  });

  describe("the All week row", () => {
    const DAYS = [DAY, NEXT];

    it("draws what runs through every day once, above columns that leave it out", () => {
      render(ui({ days: DAYS, groups: SHARED, mode: "grouped" }));

      const week = screen.getByRole("group", { name: "All week" });

      expect(
        within(week)
          .getAllByTestId("calendar-group-pill")
          .map((pill) => pill.ariaLabel),
      ).toStrictEqual(["Aspect, 1 events", "Sign, 1 events"]);
      // Three in all: the two above, and the first day's own.
      expect(screen.getAllByTestId("calendar-group-pill")).toHaveLength(3);
    });

    it("is absent when nothing runs through the week, and for a day alone", () => {
      const { rerender } = render(ui({ days: DAYS, mode: "grouped" }));

      expect(screen.queryByRole("group", { name: "All week" })).toBeNull();

      rerender(ui({ groups: SHARED, mode: "grouped" }));

      expect(screen.queryByRole("group", { name: "All week" })).toBeNull();
    });

    it("draws placeholders while the groups first load", () => {
      render(ui({ days: DAYS, groups: null, mode: "grouped" }));

      expect(
        within(screen.getByRole("group", { name: "All week" })).getByTestId(
          "layout-group-placeholder",
        ).children,
      ).toHaveLength(3);
    });

    it("opens a group in its own row alone", () => {
      render(ui({ days: DAYS, groups: SHARED, mode: "grouped" }));

      const [week, day] = screen.getAllByRole("button", {
        name: "Aspect, 1 events",
      });

      fireEvent.click(week as Element);

      expect(week?.getAttribute("aria-expanded")).toBe("true");
      expect(day?.getAttribute("aria-expanded")).toBe("false");
    });

    it("has a button named for the week, and the days' row one named for its days", () => {
      render(ui({ days: DAYS, groups: SHARED, mode: "grouped" }));

      expect(
        screen
          .getAllByTestId("calendar-all-day-control")
          .map((control) => control.textContent),
      ).toStrictEqual(["W10", "Mar 3-4"]);
    });

    it("changes the state of its own row alone from its button", () => {
      render(<Stepped days={DAYS} />);
      fireEvent.click(screen.getByRole("button", { name: /^W10: Name/u }));

      expect(screen.getByRole("button", { name: /^W10: Card/u })).toBeDefined();
      expect(
        screen.getByRole("button", { name: /^Mar 3-4: Name/u }),
      ).toBeDefined();
      expect(opened("Aspect, 1 events")).toStrictEqual(["true", "false"]);

      fireEvent.click(screen.getByRole("button", { name: /^Mar 3-4: Name/u }));

      expect(opened("Aspect, 1 events")).toStrictEqual(["true", "true"]);

      fireEvent.click(screen.getByRole("button", { name: /^Mar 3-4: Card/u }));

      expect(screen.getByRole("button", { name: /^W10: Card/u })).toBeDefined();
    });

    it("sets both rows from either button's menu", () => {
      render(<Stepped days={DAYS} />);
      fireEvent.contextMenu(screen.getByRole("button", { name: /^W10: /u }));
      fireEvent.click(screen.getByRole("menuitem", { name: "Icon" }));

      expect(screen.getByRole("button", { name: /^W10: Icon/u })).toBeDefined();
      expect(
        screen.getByRole("button", { name: /^Mar 3-4: Icon/u }),
      ).toBeDefined();
    });

    it("opens as cards with the columns when the row arrives expanded", () => {
      render(ui({ days: DAYS, groups: SHARED, mode: "expanded" }));

      expect(opened("Aspect, 1 events")).toStrictEqual(["true", "true"]);
      expect(opened("Sign, 1 events")).toStrictEqual(["true"]);
    });
  });
});
