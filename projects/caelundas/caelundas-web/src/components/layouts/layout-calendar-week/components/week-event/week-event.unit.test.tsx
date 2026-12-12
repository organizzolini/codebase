import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { WeekEvent } from "./week-event";

import type { CalendarEventRecord } from "../../../../querying/query-bar/components/query-data/components/data-loader/calendar-records.types";

const RECORD: CalendarEventRecord = {
  color: null,
  durationMinutes: 600,
  end: new Date("2026-03-03T20:00:00.000Z"),
  groups: [],
  id: "event-moon-in-sagittarius",
  name: "Moon in Sagittarius",
  note: "",
  start: new Date("2026-03-03T10:00:00.000Z"),
  tags: [],
  timezone: "America/New_York",
};

describe(WeekEvent, () => {
  it("opens its hover card from the whole block, not only its label", () => {
    render(
      <WeekEvent
        description={undefined}
        eventId={RECORD.id}
        expanded={false}
        group={undefined}
        record={RECORD}
      />,
    );

    const label = screen.getByTestId("calendar-grid-event-label");

    expect(
      screen
        .getByTestId("calendar-grid-event")
        .contains(screen.getByTestId("event-tooltip")),
    ).toBe(true);
    expect(label.querySelector('[data-testid="event-tooltip"]')).toBeNull();
  });
});
