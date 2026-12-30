import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createEventRecord } from "../../../../../../../../../testing/calendar/calendar-records";

import { EventHoverOverlay } from "./event-hover-overlay";

import type { CalendarEventRecord } from "../../../../../../../calendar-frame/events-api.types";

const EVENT: CalendarEventRecord = createEventRecord({
  id: "event-mars-square-saturn",
  name: "♂ □ ♄ Mars perfective square Saturn",
  start: new Date("2026-03-03T10:00:00.000Z"),
  timezone: "America/New_York",
});

describe(EventHoverOverlay, () => {
  it("applies its class name", () => {
    render(
      <EventHoverOverlay
        className="event-hover-overlay"
        event={EVENT}
      />,
    );

    expect(screen.getByTestId("event-hover-overlay").className).toBe(
      "event-hover-overlay",
    );
  });

  it("covers its box by default", () => {
    render(<EventHoverOverlay event={EVENT} />);

    expect(screen.getByTestId("event-hover-overlay").className).toBe(
      "absolute inset-0",
    );
  });

  it("opens the event's hover card", async () => {
    render(<EventHoverOverlay event={EVENT} />);
    const tooltip = screen.getByTestId("event-tooltip");
    fireEvent.focus(tooltip.firstElementChild ?? tooltip);

    await expect(
      screen.findByText("Mars perfective square Saturn"),
    ).resolves.toBeDefined();
  });
});
