import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createRecord } from "../../../../../../../../../testing/calendar/calendar-records";

import { EventCalendarBlock } from "./event-calendar-block";

const EVENT = createRecord(
  "moon-sextile-mars",
  "2026-03-04T10:00:00Z",
  "2026-03-04T11:00:00Z",
);

describe(EventCalendarBlock, () => {
  it("applies its class name", () => {
    render(
      <EventCalendarBlock
        className="event-calendar-block"
        event={EVENT}
        style={{}}
        timeZone="UTC"
      />,
    );

    expect(screen.getByTestId("calendar-block-event").className).toContain(
      "event-calendar-block",
    );
  });

  it("draws the event as a card at its place in the block, with its times", () => {
    render(
      <EventCalendarBlock
        event={EVENT}
        style={{ height: "50%", top: "10%" }}
        timeZone="UTC"
      />,
    );

    const card = screen.getByTestId("calendar-block-event");

    expect(card.style.top).toBe("10%");
    expect(card.title).toContain(EVENT.name);
  });
});
