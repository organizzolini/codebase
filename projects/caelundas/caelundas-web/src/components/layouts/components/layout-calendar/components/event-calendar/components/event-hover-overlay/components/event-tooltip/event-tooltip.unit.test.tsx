import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createEventRecord } from "../../../../../../../../../../../testing/calendar/calendar-records";

import { EventTooltip } from "./event-tooltip";

import type { CalendarEventRecord } from "../../../../../../../../../calendar-frame/events-api.types";

const EVENT: CalendarEventRecord = createEventRecord({
  id: "event-mars-square-saturn",
  name: "♂ □ ♄ Mars perfective square Saturn",
  note: "Mars and Saturn stand ninety degrees apart",
  start: new Date("2026-03-03T10:00:00.000Z"),
  timezone: "America/New_York",
});

/**
 * One tap of a finger, as a browser sends it.
 */
function tap(target: HTMLElement): void {
  fireEvent.pointerDown(target, { pointerType: "touch" });
  fireEvent.pointerUp(target, { pointerType: "touch" });
  fireEvent.mouseDown(target);
  fireEvent.mouseUp(target);
  fireEvent.click(target);
}

describe(EventTooltip, () => {
  it("applies its class name", () => {
    render(
      <EventTooltip
        className="event-tooltip"
        event={EVENT}
      />,
    );

    expect(screen.getByTestId("event-tooltip").className).toBe("event-tooltip");
  });

  it("draws what it is given", () => {
    render(<EventTooltip event={EVENT}>♂ □ ♄</EventTooltip>);

    expect(screen.getByText("♂ □ ♄")).toBeDefined();
  });

  it("says the name in English and the description on hover", async () => {
    render(<EventTooltip event={EVENT}>♂ □ ♄</EventTooltip>);
    fireEvent.focus(screen.getByText("♂ □ ♄"));

    await expect(
      screen.findByText("Mars perfective square Saturn"),
    ).resolves.toBeDefined();
    await expect(
      screen.findByText("Mars and Saturn stand ninety degrees apart"),
    ).resolves.toBeDefined();
  });

  it("says a label of its own in place of the event's", async () => {
    render(
      <EventTooltip
        event={EVENT}
        label={{ details: "Click to list them.", name: "2 events" }}
      >
        2
      </EventTooltip>,
    );
    fireEvent.focus(screen.getByText("2"));

    await expect(screen.findByText("2 events")).resolves.toBeDefined();
    await expect(
      screen.findByText("Click to list them."),
    ).resolves.toBeDefined();
    expect(screen.queryByText("Mars perfective square Saturn")).toBeNull();
  });

  it("shows the event's attributes as pills on hover", async () => {
    render(
      <EventTooltip
        event={{
          ...EVENT,
          attributes: [
            {
              depth: 1,
              id: "square",
              name: "Square",
              names: ["Type", "Square"],
              path: "type_square",
            },
          ],
        }}
      >
        ♂ □ ♄
      </EventTooltip>,
    );
    fireEvent.focus(screen.getByText("♂ □ ♄"));

    await expect(screen.findByText("Square")).resolves.toBeDefined();
  });

  it("draws the event's symbols above its name, so a cut-off pill can be read", async () => {
    render(<EventTooltip event={EVENT}>♂ □ ♄</EventTooltip>);
    fireEvent.focus(screen.getByText("♂ □ ♄"));

    await expect(
      screen.findByTestId("calendar-event-tooltip-symbols"),
    ).resolves.toBeDefined();
  });

  it("draws no symbols for a marker with a label of its own", async () => {
    render(
      <EventTooltip
        event={EVENT}
        label={{ name: "2 events" }}
      >
        2
      </EventTooltip>,
    );
    fireEvent.focus(screen.getByText("2"));
    await screen.findByText("2 events");

    expect(screen.queryByTestId("calendar-event-tooltip-symbols")).toBeNull();
  });

  it("opens on a tap and closes on the next, as a finger cannot hover", async () => {
    render(<EventTooltip event={EVENT}>♂ □ ♄</EventTooltip>);
    const trigger = screen.getByText("♂ □ ♄");

    tap(trigger);

    await expect(
      screen.findByText("Mars perfective square Saturn"),
    ).resolves.toBeDefined();

    tap(trigger);

    await waitFor(() => {
      expect(screen.queryByText("Mars perfective square Saturn")).toBeNull();
    });
  });
});
