import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createRecord } from "../../../../../../../../../testing/calendar/calendar-records";

import { EventCalendarList } from "./event-calendar-list";

const EVENT = createRecord(
  "moon-sextile-mars",
  "2026-03-04T10:00:00Z",
  "2026-03-04T11:00:00Z",
);

describe(EventCalendarList, () => {
  it("applies its class name", () => {
    render(
      <EventCalendarList
        className="event-calendar-list"
        event={EVENT}
        time="none"
        timeZone="UTC"
      />,
    );

    expect(screen.getByTestId("event-calendar-list").className).toBe(
      "event-calendar-list",
    );
  });

  it("starts the row with the event's start time", () => {
    render(
      <EventCalendarList
        event={EVENT}
        time="start"
        timeZone="UTC"
      />,
    );

    expect(screen.getByText(/10:00/)).toBeDefined();
  });

  it("starts the row with the start and the end for a range", () => {
    render(
      <EventCalendarList
        event={EVENT}
        time="range"
        timeZone="UTC"
      />,
    );

    expect(screen.getByText(/10:00.*11:00/)).toBeDefined();
  });

  it("starts the row with nothing for none", () => {
    render(
      <EventCalendarList
        event={EVENT}
        time="none"
        timeZone="UTC"
      />,
    );

    expect(screen.queryByText(/10:00/)).toBeNull();
  });
});
