import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  EventCalendar,
  EventCalendarViewContext,
} from "@codebase/presentation";

import {
  createHourColumn,
  groupNode,
} from "../../../../../../../../../../../testing/calendar/calendar-builders";
import { MetricCatalogFixture } from "../../../../../../../../../../../testing/metrics/metric-catalog";

import { CalendarHourColumn } from "./calendar-hour-column";

import type { CalendarHourColumnProperties } from "./calendar-hour-column";
import type { ReactNode } from "react";

const DAY = "2026-03-04";

/** An event of an hour's length in a lane of four, by its start. */
function createSegment(
  name: string,
  lane: number,
  [startMinimum, endMinimum]: readonly [number, number] = [600, 660],
): CalendarHourColumnProperties["column"]["segments"][number] {
  const start = new Date(`${DAY}T10:00:00.000Z`);
  const end = new Date(`${DAY}T11:00:00.000Z`);

  return {
    column: lane,
    columnCount: 4,
    columnSpan: 1,
    continuesAfter: false,
    continuesBefore: false,
    day: new Date(`${DAY}T00:00:00.000Z`),
    endMin: endMinimum,
    isEnd: true,
    isStart: true,
    occurrence: {
      allDay: false,
      end,
      event: { end, id: name, start, title: name },
      eventId: name,
      isRecurring: false,
      key: name,
      start,
    },
    startMin: startMinimum,
  };
}

/** The column in the event calendar its events are drawn by. */
const PROPERTIES: CalendarHourColumnProperties = {
  column: createHourColumn(DAY, {
    groups: [
      groupNode({ id: "Aries", label: "Aries" }),
      groupNode({ id: "Sun", label: "Sun" }),
    ],
    segments: [createSegment("first", 0), createSegment("last", 3, [615, 630])],
  }),
  span: { id: DAY, start: 1000, width: 400 },
  window: [0, 2000],
};

function renderColumn(
  change: Partial<CalendarHourColumnProperties> = {},
): void {
  render(
    <CalendarHourColumn
      {...PROPERTIES}
      {...change}
    />,
    { wrapper: Wrapper },
  );
}

/** The catalog and the event calendar the column is drawn in. */
function Wrapper({ children }: Readonly<{ children: ReactNode }>): ReactNode {
  return (
    <MetricCatalogFixture>
      <EventCalendar
        events={[]}
        timeZone="UTC"
      >
        <EventCalendarViewContext value={{ view: "week" }}>
          {children}
        </EventCalendarViewContext>
      </EventCalendar>
    </MetricCatalogFixture>
  );
}

describe(CalendarHourColumn, () => {
  it("applies its class name", () => {
    render(
      <CalendarHourColumn
        {...PROPERTIES}
        className="calendar-hour-column"
      />,
      { wrapper: Wrapper },
    );

    expect(screen.getByTestId("calendar-hour-column").className).toBe(
      "calendar-hour-column",
    );
  });

  it("is named for its day and its group at each facet", () => {
    renderColumn();

    expect(
      screen.getByRole("group", { name: /^Wed 4, March 2026, Aries, Sun$/u }),
    ).toBeDefined();
  });

  it("places each event in its lane", () => {
    renderColumn();

    const box = screen
      .getByText("last")
      .closest<HTMLElement>("[data-slot=event-calendar-event]")?.parentElement;

    expect(box?.style.left).toContain("0.75");
    expect(box?.style.width).toContain("0.25");
  });

  it("draws the lanes within the window alone", () => {
    renderColumn({ window: [1250, 2000] });

    expect(screen.queryByText("first")).toBeNull();
    expect(screen.getByText("last")).toBeDefined();
  });
});
