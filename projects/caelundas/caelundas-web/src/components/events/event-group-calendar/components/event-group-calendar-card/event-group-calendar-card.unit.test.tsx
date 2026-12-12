import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { createRecord } from "../../../../../../testing/calendar/calendar-records";

import { EventGroupCalendarCard } from "./event-group-calendar-card";

import type { CalendarEventGroup } from "../../../../querying/query-bar/components/query-data/components/data-groups/calendar-groups.types";

const GROUP: CalendarEventGroup = {
  color: undefined,
  events: [createRecord("a", "2026-03-04T10:00:00Z")],
  id: "aspect",
  key: "aspect",
  label: "Aspect",
  rank: "aspect",
};

describe(EventGroupCalendarCard, () => {
  it("applies its class name", () => {
    render(
      <EventGroupCalendarCard
        className="event-group-calendar-card"
        group={GROUP}
        isOpen={false}
        nested={false}
        onToggle={vi.fn<() => void>()}
      />,
    );

    expect(screen.getByTestId("calendar-group-card").className).toContain(
      "event-group-calendar-card",
    );
  });

  it("draws its pill alone when closed, and its content beneath the pill when open", () => {
    const { rerender } = render(
      <EventGroupCalendarCard
        group={GROUP}
        isOpen={false}
        nested={false}
        onToggle={vi.fn<() => void>()}
      >
        <span>inside</span>
      </EventGroupCalendarCard>,
    );

    expect(screen.queryByText("inside")).toBeNull();

    rerender(
      <EventGroupCalendarCard
        group={GROUP}
        nested={false}
        onToggle={vi.fn<() => void>()}
        isOpen
      >
        <span>inside</span>
      </EventGroupCalendarCard>,
    );

    expect(screen.getByText("inside")).toBeDefined();
  });

  it("asks to toggle when its pill is pressed", () => {
    const onToggle = vi.fn<() => void>();

    render(
      <EventGroupCalendarCard
        group={GROUP}
        isOpen={false}
        nested={false}
        onToggle={onToggle}
      />,
    );

    fireEvent.click(screen.getByRole("button"));

    expect(onToggle).toHaveBeenCalledTimes(1);
  });
});
