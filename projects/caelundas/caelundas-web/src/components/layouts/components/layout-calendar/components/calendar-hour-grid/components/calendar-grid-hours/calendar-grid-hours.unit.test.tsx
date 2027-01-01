import { render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { EventCalendar } from "@codebase/presentation";

import { createHourDay } from "../../../../../../../../../testing/calendar/calendar-builders";
import { MetricCatalogFixture } from "../../../../../../../../../testing/metrics/metric-catalog";

import { CalendarGridHours } from "./calendar-grid-hours";

import type { CalendarGridHoursProperties } from "./calendar-grid-hours";
import type { ReactNode } from "react";

const DAYS = [
  "2026-03-01",
  "2026-03-02",
  "2026-03-03",
  "2026-03-04",
  "2026-03-05",
  "2026-03-06",
  "2026-03-07",
];
const SPANS = DAYS.map((id, index) => ({ id, start: index * 100, width: 100 }));
const PROPERTIES: CalendarGridHoursProperties = {
  days: DAYS.map((day) => createHourDay(day)),
  geometry: {
    columns: SPANS,
    days: SPANS,
    headings: [],
    weeks: [{ id: "2026-03-01", start: 0, width: 700 }],
    width: 700,
  },
  getEdge: () => "",
  isNowWeekly: true,
  window: [0, 700],
};

/** The widths the present's line may cross. */
function readLines(): string[] {
  return Array.from(
    document.querySelectorAll<HTMLElement>(".pointer-events-none.inset-y-0"),
    ({ style }) => style.width,
  );
}

/** The catalog and the event calendar the hours are drawn in. */
function Wrapper({ children }: Readonly<{ children: ReactNode }>): ReactNode {
  return (
    <MetricCatalogFixture>
      <EventCalendar
        events={[]}
        timeZone="UTC"
      >
        {children}
      </EventCalendar>
    </MetricCatalogFixture>
  );
}

describe(CalendarGridHours, () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: new Date("2026-03-04T12:00:00.000Z") });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("applies its class name", () => {
    render(
      <CalendarGridHours
        {...PROPERTIES}
        className="calendar-grid-hours"
      />,
      { wrapper: Wrapper },
    );

    expect(screen.getByTestId("calendar-grid-hours").className).toBe(
      "calendar-grid-hours",
    );
  });

  it("draws the columns on screen alone", () => {
    render(
      <CalendarGridHours
        {...PROPERTIES}
        window={[0, 250]}
      />,
      { wrapper: Wrapper },
    );

    expect(
      within(screen.getByRole("group", { name: "Hours" })).getAllByRole(
        "group",
      ),
    ).toHaveLength(3);
  });

  it.each([
    { isNowWeekly: true, widths: ["700px"] },
    { isNowWeekly: false, widths: DAYS.map(() => "100px") },
  ])(
    "draws the present's line over its week or its day, weekly: $isNowWeekly",
    ({ isNowWeekly, widths }) => {
      render(
        <CalendarGridHours
          {...PROPERTIES}
          isNowWeekly={isNowWeekly}
        />,
        { wrapper: Wrapper },
      );

      expect(readLines()).toStrictEqual(widths);
    },
  );
});
