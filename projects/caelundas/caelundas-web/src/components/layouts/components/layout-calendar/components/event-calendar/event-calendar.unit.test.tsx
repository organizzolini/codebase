import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createRecord } from "../../../../../../../testing/calendar/calendar-records";

import { EventCalendar } from "./event-calendar";

const EVENT = createRecord(
  "moon-sextile-mars",
  "2026-03-04T10:00:00Z",
  "2026-03-04T11:00:00Z",
);

describe(EventCalendar, () => {
  it("applies its class name", () => {
    render(
      <EventCalendar
        className="event-calendar"
        drawing={{ description: undefined, edge: undefined, variant: "grid" }}
        event={EVENT}
      />,
    );

    expect(screen.getByTestId("event-calendar").className).toBe(
      "event-calendar",
    );
  });

  it("draws the hour grid's pill", () => {
    render(
      <EventCalendar
        drawing={{ description: undefined, edge: undefined, variant: "grid" }}
        event={EVENT}
      />,
    );

    expect(screen.getByTestId("calendar-grid-event")).toBeDefined();
  });

  it("draws a card in a block at its place", () => {
    render(
      <EventCalendar
        drawing={{ style: { top: "10%" }, timeZone: "UTC", variant: "block" }}
        event={EVENT}
      />,
    );

    expect(screen.getByTestId("calendar-block-event").style.top).toBe("10%");
  });

  it("draws a row in a list with the time it is told", () => {
    render(
      <EventCalendar
        drawing={{ time: "start", timeZone: "UTC", variant: "list" }}
        event={EVENT}
      />,
    );

    expect(screen.getByText(/10:00/)).toBeDefined();
  });
});
