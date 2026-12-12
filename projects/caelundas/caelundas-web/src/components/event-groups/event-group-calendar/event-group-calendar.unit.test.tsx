import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { createRecord } from "../../../../testing/calendar/calendar-records";

import { EventGroupCalendar } from "./event-group-calendar";

import type { CalendarEventGroup } from "../../querying/query-bar/components/query-data/components/data-groups/calendar-groups.types";

const EVENT = createRecord(
  "early",
  "2026-03-04T10:00:00Z",
  "2026-03-04T11:00:00Z",
);
const GROUP: CalendarEventGroup = {
  color: "#336699",
  events: [EVENT],
  id: "aspect",
  key: "aspect",
  label: "Aspect",
  rank: "aspect",
};

describe(EventGroupCalendar, () => {
  it("applies its class name", () => {
    render(
      <EventGroupCalendar
        className="event-group-calendar"
        drawing={{
          group: GROUP,
          isOpen: false,
          nested: false,
          onToggle: vi.fn<() => void>(),
          variant: "card",
        }}
      />,
    );

    expect(screen.getByTestId("event-group-calendar").className).toBe(
      "event-group-calendar",
    );
  });

  it("draws a card that opens in place", () => {
    render(
      <EventGroupCalendar
        drawing={{
          group: GROUP,
          isOpen: true,
          nested: false,
          onToggle: vi.fn<() => void>(),
          variant: "card",
        }}
      >
        <span>inside</span>
      </EventGroupCalendar>,
    );

    expect(screen.getByTestId("calendar-group-card").dataset["open"]).toBe(
      "true",
    );
    expect(screen.getByText("inside")).toBeDefined();
  });

  it("draws a block of the hour grid as its pill when it is closed", () => {
    render(
      <EventGroupCalendar
        drawing={{
          expanded: false,
          group: GROUP,
          groupColors: undefined,
          grouping: undefined,
          members: [EVENT],
          timeZone: "UTC",
          variant: "block",
        }}
      />,
    );

    expect(screen.getByTestId("calendar-group-block-label")).toBeDefined();
    expect(screen.queryByTestId("calendar-group-block-body")).toBeNull();
  });

  it("draws a block with the cards of its events when it is open", () => {
    render(
      <EventGroupCalendar
        drawing={{
          expanded: true,
          group: GROUP,
          groupColors: undefined,
          grouping: undefined,
          members: [EVENT],
          timeZone: "UTC",
          variant: "block",
        }}
      />,
    );

    expect(screen.getByTestId("calendar-group-block-body")).toBeDefined();
    expect(screen.getAllByTestId("calendar-block-event")).toHaveLength(1);
  });
});
