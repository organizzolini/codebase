import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  createHourColumn,
  createHourDay,
  groupNode,
} from "../../../../../../../testing/calendar/calendar-builders";
import { CalendarGroupsHarness } from "../../../../../../../testing/calendar/calendar-groups";
import { createRecord } from "../../../../../../../testing/calendar/calendar-records";
import { useGridGeometry } from "../calendar-hour-grid/hooks/use-grid-geometry/use-grid-geometry";

import { CalendarAllDay } from "./calendar-all-day";

import type { DayOpener } from "../../layout-calendar.types";
import type { HourDay } from "../calendar-hour-grid/calendar-hour-grid.types";
import type { CalendarAllDayProperties } from "./calendar-all-day";
import type { ReactNode } from "react";

const FIRST_DAY = "2026-03-03";
const LAST_DAY = "2026-03-04";
const LONG = createRecord(
  "long",
  "2026-03-01T00:00:00Z",
  "2026-03-06T00:00:00Z",
);
const ASPECT = groupNode({ events: [LONG], id: "Aspect", label: "Aspect" });
const SIGN = groupNode({ events: [LONG], id: "Sign", label: "Sign" });
const DAYS = [
  createHourDay(FIRST_DAY, { groups: [ASPECT, SIGN] }),
  createHourDay(LAST_DAY, { groups: [ASPECT] }),
];
const WEEK = { groups: [ASPECT], place: "week/" };

/** The rows over the days given, each a hundred pixels wide. */
function Harness(
  properties: Readonly<
    Partial<CalendarAllDayProperties> & { open?: readonly string[] }
  >,
): ReactNode {
  const { open = [], ...rest } = properties;
  const days: readonly HourDay[] = rest.days ?? DAYS;
  const { geometry } = useGridGeometry({ days, dayWidth: 100, levels: 0 });

  return (
    <CalendarGroupsHarness
      groups={[]}
      open={open}
    >
      <CalendarAllDay
        days={days}
        geometry={geometry}
        getEdge={(isLast) => (isLast ? "last" : "inner")}
        period={[FIRST_DAY, LAST_DAY]}
        timeZone="UTC"
        weeks={[]}
        window={[0, geometry.width]}
        {...rest}
      />
    </CalendarGroupsHarness>
  );
}

function opened(name: string): (null | string)[] {
  return screen
    .getAllByRole("button", { name })
    .map((button) => button.getAttribute("aria-expanded"));
}

/** What each column's group pills say. */
function readPills(): (null | string)[][] {
  return [
    ...document.querySelectorAll<HTMLElement>(
      '[data-slot="event-calendar-all-day-cell"]',
    ),
  ].map((cell) =>
    within(cell)
      .queryAllByTestId("calendar-group-pill")
      .map((pill) => pill.ariaLabel),
  );
}

describe(CalendarAllDay, () => {
  it("applies its class name", () => {
    render(
      <CalendarAllDay
        className="calendar-all-day"
        days={DAYS}
        geometry={{ columns: [], days: [], headings: [], weeks: [], width: 0 }}
        getEdge={() => ""}
        period={[FIRST_DAY, LAST_DAY]}
        timeZone="UTC"
        weeks={[]}
        window={[0, 0]}
      />,
      {
        wrapper: ({ children }) => (
          <CalendarGroupsHarness groups={[]}>{children}</CalendarGroupsHarness>
        ),
      },
    );

    expect(screen.getByTestId("calendar-all-day").className).toBe(
      "calendar-all-day",
    );
  });

  it("draws each whole day's groups closed in its own column", () => {
    render(<Harness />);

    expect(readPills()).toStrictEqual([
      ["Aspect, 1 events", "Sign, 1 events"],
      ["Aspect, 1 events"],
    ]);
    expect(screen.queryByTestId("calendar-event-pill")).toBeNull();
  });

  it("draws the week's row for what runs through a neighbor alone, and none for no week's", () => {
    const empty = { groups: [], place: "week/none" };
    const { rerender } = render(<Harness weeks={[empty, WEEK]} />);

    expect(screen.getByRole("group", { name: "All week" })).toBeDefined();

    rerender(<Harness weeks={[empty, empty]} />);

    expect(screen.queryByRole("group", { name: "All week" })).toBeNull();
  });

  it("opens a group on one day alone", () => {
    render(<Harness />);
    fireEvent.click(
      screen.getAllByRole("button", { name: "Aspect, 1 events" })[0] as Element,
    );

    expect(opened("Aspect, 1 events")).toStrictEqual(["true", "false"]);
    expect(screen.getAllByTestId("calendar-event-pill")).toHaveLength(1);
  });

  it("lists a divided day's events in its groups' columns, the last with a line of its own", () => {
    const day = createHourDay(FIRST_DAY, {
      columns: [
        createHourColumn(FIRST_DAY, {
          events: [LONG],
          groups: [ASPECT],
          isLast: false,
        }),
        createHourColumn(FIRST_DAY, { groups: [SIGN] }),
      ],
    });

    render(<Harness days={[day]} />);

    const cells = [
      ...document.querySelectorAll<HTMLElement>(
        '[data-slot="event-calendar-all-day-cell"]',
      ),
    ];

    expect(readPills()).toStrictEqual([[], []]);
    expect(
      cells.map(
        (cell) => within(cell).queryAllByTestId("calendar-event-pill").length,
      ),
    ).toStrictEqual([1, 0]);
    expect(
      cells.map(({ className }) => className.split(" ").at(-1)),
    ).toStrictEqual(["inner", "last"]);
  });

  it("draws placeholders, and is busy, while a day shown is still to be read", () => {
    const { rerender } = render(
      <Harness days={[createHourDay(FIRST_DAY, { groups: null })]} />,
    );

    expect(screen.getByTestId("skeleton-pills").children).toHaveLength(3);
    expect(screen.getByTestId("calendar-all-day").ariaBusy).toBe("true");

    rerender(
      <Harness
        days={[
          createHourDay(FIRST_DAY),
          createHourDay("2026-03-09", { groups: null }),
        ]}
      />,
    );

    expect(screen.getByTestId("calendar-all-day").ariaBusy).toBe("false");
  });

  it("opens and closes every card of the days shown from its button, one opened by hand too", () => {
    render(
      <Harness
        days={[
          ...DAYS,
          createHourDay("2026-03-05", {
            groups: [groupNode({ id: "Body", label: "Body" })],
          }),
        ]}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Sign, 1 events" }));

    const button = screen.getByRole("button", { name: /^Mar 3-4\. /u });

    fireEvent.click(button);

    expect(opened("Aspect, 1 events")).toStrictEqual(["true", "true"]);
    expect(opened("Sign, 1 events")).toStrictEqual(["true"]);
    expect(opened("Body, 0 events")).toStrictEqual(["false"]);

    fireEvent.click(button);

    expect(opened("Aspect, 1 events")).toStrictEqual(["false", "false"]);
  });

  it("opens the first day in another layout from both buttons", () => {
    const onOpenDay = vi.fn<DayOpener>();

    render(
      <Harness
        onOpenDay={onOpenDay}
        weeks={[WEEK]}
      />,
    );

    for (const name of [/^W10\. /u, /^Mar 3-4\. /u]) {
      fireEvent.contextMenu(screen.getByRole("button", { name }));
      fireEvent.click(screen.getByRole("menuitem", { name: "Open day" }));
    }

    expect(onOpenDay.mock.calls).toStrictEqual([
      ["day", FIRST_DAY],
      ["day", FIRST_DAY],
    ]);
  });

  describe("the All week row", () => {
    it("draws what runs through the week above the columns, its button opening it alone", () => {
      render(<Harness weeks={[WEEK]} />);

      const week = screen.getByRole("group", { name: "All week" });

      fireEvent.click(within(week).getByRole("button", { name: /^W10\. /u }));

      expect(opened("Aspect, 1 events")).toStrictEqual([
        "true",
        "false",
        "false",
      ]);
    });

    it("draws placeholders while the week is still to be read", () => {
      render(<Harness weeks={[{ groups: null, place: "week/" }]} />);

      expect(
        within(screen.getByRole("group", { name: "All week" })).getByTestId(
          "skeleton-pills",
        ).children,
      ).toHaveLength(3);
    });

    it("is absent when nothing runs through the week, and for a day alone", () => {
      const { rerender } = render(
        <Harness weeks={[{ groups: [], place: "week/" }]} />,
      );

      expect(screen.queryByRole("group", { name: "All week" })).toBeNull();

      rerender(<Harness weeks={[]} />);

      expect(screen.queryByRole("group", { name: "All week" })).toBeNull();
    });
  });
});
