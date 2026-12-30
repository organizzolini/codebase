import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createEventRecord } from "../../../../../../../../../testing/calendar/calendar-records";

import { EventCalendarGrid } from "./event-calendar-grid";

import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";

const RECORD: CalendarEventRecord = createEventRecord({
  durationMinutes: 600,
  end: new Date("2026-03-03T20:00:00.000Z"),
  id: "event-moon-in-sagittarius",
  name: "Moon in Sagittarius",
  start: new Date("2026-03-03T10:00:00.000Z"),
  timezone: "America/New_York",
});

describe(EventCalendarGrid, () => {
  it("applies its class name", () => {
    render(
      <EventCalendarGrid
        className="event-calendar-grid"
        description={undefined}
        event={RECORD}
      />,
    );

    expect(screen.getByTestId("event-calendar-grid").className).toBe(
      "event-calendar-grid",
    );
  });

  it("opens its hover card from the whole block, not only its label", () => {
    render(
      <EventCalendarGrid
        description={undefined}
        event={RECORD}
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

  it("marks the end of a long event that its block stands for", () => {
    render(
      <EventCalendarGrid
        description={undefined}
        edge="start"
        event={RECORD}
      />,
    );

    expect(screen.getByTestId("calendar-grid-event").dataset["edge"]).toBe(
      "start",
    );
  });
});
