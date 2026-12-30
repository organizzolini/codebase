import { fireEvent, render, screen, within } from "@testing-library/react";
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
      within(cell).queryByTestId(/^(skeleton-pills|layout-group-placeholder)$/u)
        ?.children.length,
  );
}

/** The all-day row under the layout's shared groups, which it opens through. */
function ui(
  properties: Readonly<{
    days?: readonly Date[];
    grouping?: LevelsGrouping;
    groups?: null | readonly LoadedGroup[];
    icons?: boolean;
    onOpenDay?: DayOpener;
    open?: readonly string[];
  }> = {},
): ReactNode {
  const {
    grouping = FLAT,
    groups = GROUPS,
    icons = false,
    open = [],
  } = properties;

  return (
    <CalendarGroupsHarness
      grouping={grouping}
      groups={groups}
      icons={icons}
      open={open}
      spans={SPANS}
    >
      <CalendarAllDay
        days={properties.days ?? [DAY]}
        groupColors={undefined}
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
        groupColors={undefined}
        timeZone="UTC"
      />,
      { wrapper: CalendarGroupsWrapper },
    );

    expect(screen.getByTestId("calendar-all-day").className).toBe(
      "calendar-all-day",
    );
  });

  it("keeps every column's width equal, the last one's border transparent", () => {
    render(ui({ days: [DAY, NEXT], groups: [] }));

    const cells = document.querySelectorAll(
      '[data-slot="event-calendar-all-day-cell"]',
    );

    expect(cells[1]?.className).toContain("last:border-e-transparent");
    expect(cells[1]?.className).not.toContain("border-e-0");
  });

  it("groups the day's events, each group closed", () => {
    render(ui());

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
        open: ["/0:Aspect"],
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
      }),
    );
    fireEvent.click(screen.getByRole("button", { name: "Aspect, 2 events" }));

    expect(readPlaceholders()).toStrictEqual([1]);
  });

  it("draws three placeholders in each column while the groups first load", () => {
    render(ui({ days: [DAY, NEXT], groups: null }));

    expect(readPlaceholders()).toStrictEqual([3, 3]);
  });

  it("draws placeholders for a day the groups read did not count", () => {
    render(ui({ days: [new Date("2026-03-05T00:00:00Z")] }));

    expect(readPlaceholders()).toStrictEqual([3]);
    expect(screen.getByTestId("calendar-all-day").ariaBusy).toBe("true");
  });

  it("draws nothing to wait for with no grouping", () => {
    render(ui({ grouping: { levels: [] }, groups: null }));

    expect(readPlaceholders()).toStrictEqual([undefined]);
  });

  it("opens a group in place and closes it again", () => {
    render(ui());

    const pill = screen.getByRole("button", { name: "Aspect, 1 events" });

    fireEvent.click(pill);

    expect(pill.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getAllByTestId("calendar-event-pill")).toHaveLength(1);

    fireEvent.click(pill);

    expect(screen.queryByTestId("calendar-group-list")).toBeNull();
  });

  it("opens every group open everywhere as a card of its events, each closing from its header", () => {
    render(ui({ open: ["/0:Aspect", "/0:Sign"] }));

    expect(screen.getAllByTestId("calendar-event-pill")).toHaveLength(2);

    const [header] = screen.getAllByRole("button", {
      name: /^(?:Aspect|Sign), 1 events$/u,
    });

    expect(header?.getAttribute("aria-expanded")).toBe("true");

    if (header !== undefined) {
      fireEvent.click(header);
    }

    expect(screen.getAllByTestId("calendar-event-pill")).toHaveLength(1);
  });

  it("shows closed cards as icons when the display asks, an open one by its name", () => {
    render(ui({ icons: true }));

    const readPills = (): (null | string)[] =>
      screen
        .getAllByTestId("calendar-group-pill")
        .map((pill) => pill.textContent);

    expect(readPills()).toStrictEqual(["1", "1"]);

    fireEvent.click(screen.getByRole("button", { name: "Aspect, 1 events" }));

    expect(readPills()).toStrictEqual(["Aspect1", "1"]);
  });

  it("opens and closes every card of its days from its button, one opened by hand too", () => {
    render(ui());
    fireEvent.click(screen.getByRole("button", { name: "Sign, 1 events" }));

    const button = screen.getByRole("button", {
      name: "Mar 3. Click to open. Right-click for other layouts.",
    });

    expect(button.textContent).toBe("Mar 3");

    fireEvent.click(button);

    expect(opened("Aspect, 1 events")).toStrictEqual(["true"]);
    expect(opened("Sign, 1 events")).toStrictEqual(["true"]);
    expect(button.ariaLabel).toContain("Click to close.");

    fireEvent.click(button);

    expect(opened("Aspect, 1 events")).toStrictEqual(["false"]);
    expect(opened("Sign, 1 events")).toStrictEqual(["false"]);
  });

  it("opens one level of a pill's group, its subgroups closed", () => {
    render(ui({ groups: NESTED }));
    fireEvent.click(screen.getByRole("button", { name: "Aspect, 2 events" }));

    expect(screen.getAllByTestId("calendar-group-card")).toHaveLength(3);
    expect(screen.queryAllByTestId("calendar-event-pill")).toHaveLength(0);
  });

  it("opens a group on one day alone, the same group closed on the next", () => {
    render(ui({ days: [DAY, NEXT] }));
    fireEvent.click(
      screen.getAllByRole("button", { name: "Aspect, 1 events" })[0] as Element,
    );

    expect(opened("Aspect, 1 events")).toStrictEqual(["true", "false"]);
  });

  it("opens the first day in another layout from both buttons", () => {
    const onOpenDay = vi.fn<DayOpener>();

    render(ui({ days: [DAY, NEXT], groups: SHARED, onOpenDay }));

    for (const name of [/^W10\. /u, /^Mar 3-4\. /u]) {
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
      render(ui({ days: DAYS, groups: SHARED }));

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
      const { rerender } = render(ui({ days: DAYS }));

      expect(screen.queryByRole("group", { name: "All week" })).toBeNull();

      rerender(ui({ groups: SHARED }));

      expect(screen.queryByRole("group", { name: "All week" })).toBeNull();
    });

    it("draws placeholders while the groups first load", () => {
      render(ui({ days: DAYS, groups: null }));

      expect(
        within(screen.getByRole("group", { name: "All week" })).getByTestId(
          "skeleton-pills",
        ).children,
      ).toHaveLength(3);
    });

    it("opens a group in its own row alone", () => {
      render(ui({ days: DAYS, groups: SHARED }));

      const [week, day] = screen.getAllByRole("button", {
        name: "Aspect, 1 events",
      });

      fireEvent.click(week as Element);

      expect(week?.getAttribute("aria-expanded")).toBe("true");
      expect(day?.getAttribute("aria-expanded")).toBe("false");
    });

    it("has a button named for the week, and the days' row one named for its days", () => {
      render(ui({ days: DAYS, groups: SHARED }));

      expect(
        screen
          .getAllByTestId("calendar-period-button")
          .map((control) => control.textContent),
      ).toStrictEqual(["W10", "Mar 3-4"]);
    });

    it("opens its own row alone from its button, as the days' does theirs", () => {
      render(ui({ days: DAYS, groups: SHARED }));
      fireEvent.click(screen.getByRole("button", { name: /^W10\. /u }));

      expect(opened("Aspect, 1 events")).toStrictEqual(["true", "false"]);

      fireEvent.click(screen.getByRole("button", { name: /^Mar 3-4\. /u }));

      expect(opened("Aspect, 1 events")).toStrictEqual(["true", "true"]);
    });

    it("draws both buttons open when every group is open everywhere", () => {
      render(
        ui({ days: DAYS, groups: SHARED, open: ["/0:Aspect", "/0:Sign"] }),
      );

      expect(
        screen
          .getAllByTestId("calendar-period-button")
          .map((control) =>
            within(control).getByRole("button").getAttribute("aria-expanded"),
          ),
      ).toStrictEqual(["true", "true"]);
    });
  });
});
