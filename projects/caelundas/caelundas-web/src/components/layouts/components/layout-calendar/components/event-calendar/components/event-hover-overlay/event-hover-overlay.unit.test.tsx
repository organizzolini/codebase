import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { EventHoverOverlay } from "./event-hover-overlay";

import type { CalendarEventRecord } from "../../../../../../../index-calendar/components/layout-groups-provider/hooks/use-kept-groups/events-api.types";

const EVENT: CalendarEventRecord = {
  color: null,
  durationMinutes: 0,
  end: new Date("2026-03-03T10:00:00.000Z"),
  groups: [],
  id: "event-mars-square-saturn",
  name: "♂ □ ♄ Mars perfective square Saturn",
  note: "",
  start: new Date("2026-03-03T10:00:00.000Z"),
  tags: [],
  timezone: "America/New_York",
};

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
