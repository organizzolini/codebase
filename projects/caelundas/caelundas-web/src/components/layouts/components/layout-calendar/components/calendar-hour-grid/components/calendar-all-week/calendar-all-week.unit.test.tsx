import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  createHourDay,
  groupNode,
} from "../../../../../../../../../testing/calendar/calendar-builders";
import { CalendarGroupsHarness } from "../../../../../../../../../testing/calendar/calendar-groups";
import { createRecord } from "../../../../../../../../../testing/calendar/calendar-records";
import { addCalendarDays } from "../../../../../../../calendar-page/components/index-calendar/hooks/use-calendar-days/calendar-days.utilities";
import { useGridGeometry } from "../../hooks/use-grid-geometry/use-grid-geometry";

import { CalendarAllWeek } from "./calendar-all-week";

import type { DayOpener } from "../../../../layout-calendar.types";
import type { CalendarAllWeekProperties } from "./calendar-all-week";
import type { ReactNode } from "react";

const SUNDAY = "2026-03-01";
const SHOWN_DAY = "2026-03-04";
const WHOLE = createRecord(
  "whole",
  "2026-02-20T00:00:00Z",
  "2026-03-20T00:00:00Z",
);
const ASPECT = groupNode({ events: [WHOLE], id: "Aspect", label: "Aspect" });
// Two weeks, as the hours draw them.
const DAYS = Array.from({ length: 14 }, (_, index) =>
  createHourDay(addCalendarDays(SUNDAY, index)),
);
const WEEK = { groups: [ASPECT], place: "week/" };
const NEIGHBOR = { groups: [ASPECT], place: "neighbor/" };
const EMPTY = { groups: [], place: "none/" };

/** The row over two weeks, each day a hundred pixels wide. */
function Harness(
  properties: Readonly<Partial<CalendarAllWeekProperties>>,
): ReactNode {
  const { geometry } = useGridGeometry({
    days: DAYS,
    dayWidth: 100,
    levels: 0,
  });

  return (
    <CalendarGroupsHarness groups={[]}>
      <CalendarAllWeek
        geometry={geometry}
        period={[SUNDAY, "2026-03-07"]}
        timeZone="UTC"
        weeks={[WEEK, NEIGHBOR]}
        window={[0, geometry.width]}
        {...properties}
      />
    </CalendarGroupsHarness>
  );
}

function readOpened(): (null | string)[] {
  return screen
    .getAllByRole("button", { name: "Aspect, 1 events" })
    .map((button) => button.getAttribute("aria-expanded"));
}

describe(CalendarAllWeek, () => {
  it("applies its class name", () => {
    render(
      <CalendarAllWeek
        className="calendar-all-week"
        geometry={{ columns: [], days: [], headings: [], weeks: [], width: 0 }}
        period={[SUNDAY, "2026-03-07"]}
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

    expect(screen.getByTestId("calendar-all-week").className).toBe(
      "calendar-all-week",
    );
  });

  it.each([
    { period: [SUNDAY, "2026-03-07"], shown: "week" },
    { period: [SHOWN_DAY, SHOWN_DAY], shown: "day" },
  ] as const)(
    "opens the groups of the $shown's own week alone from its button",
    ({ period }) => {
      render(<Harness period={period} />);
      fireEvent.click(screen.getByRole("button", { name: /^W10\. /u }));

      expect(readOpened()).toStrictEqual(["true", "false"]);
    },
  );

  it("opens the first day shown in another layout from its button", () => {
    const onOpenDay = vi.fn<DayOpener>();

    render(<Harness onOpenDay={onOpenDay} />);
    fireEvent.contextMenu(screen.getByRole("button", { name: /^W10\. /u }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Open day" }));

    expect(onOpenDay.mock.calls).toStrictEqual([["day", SUNDAY]]);
  });

  it("draws placeholders while the week is still to be read", () => {
    render(<Harness weeks={[{ groups: null, place: "week/" }, EMPTY]} />);

    expect(
      within(screen.getByRole("group", { name: "All week" })).getByTestId(
        "skeleton-pills",
      ).children,
    ).toHaveLength(3);
  });

  it("is drawn for what runs through a neighbor alone, and absent when nothing runs through any", () => {
    const { rerender } = render(<Harness weeks={[EMPTY, NEIGHBOR]} />);

    expect(screen.getByRole("group", { name: "All week" })).toBeDefined();

    rerender(<Harness weeks={[EMPTY, EMPTY]} />);

    expect(screen.queryByRole("group", { name: "All week" })).toBeNull();
  });
});
