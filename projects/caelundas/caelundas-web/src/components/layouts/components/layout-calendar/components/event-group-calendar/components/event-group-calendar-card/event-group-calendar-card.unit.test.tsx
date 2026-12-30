import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { groupNode } from "../../../../../../../../../testing/calendar/calendar-builders";
import { CalendarGroupsHarness } from "../../../../../../../../../testing/calendar/calendar-groups";
import { createRecord } from "../../../../../../../../../testing/calendar/calendar-records";

import { EventGroupCalendarCard } from "./event-group-calendar-card";

import type { ReactNode } from "react";

const GROUP = groupNode({
  events: [createRecord("a", "2026-03-04T10:00:00Z")],
  id: "aspect",
  label: "Aspect",
  rank: "aspect",
});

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

    expect(screen.getByTestId("event-group-calendar-card").className).toBe(
      "event-group-calendar-card",
    );
  });

  it("passes its block's background down to the label that covers what it holds", () => {
    render(
      <div style={{ backgroundColor: "rgb(1, 2, 3)" }}>
        <EventGroupCalendarCard
          box="block"
          group={GROUP}
          nested={false}
          onToggle={vi.fn<() => void>()}
          isOpen
        />
      </div>,
    );

    expect(
      screen.getByTestId("event-group-calendar-card").style.backgroundColor,
    ).toBe("inherit");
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

  it("shows icons in place of names while closed, when the display asks", () => {
    const ui = (isOpen: boolean): ReactNode => (
      <CalendarGroupsHarness
        groups={[]}
        icons
      >
        <EventGroupCalendarCard
          group={GROUP}
          isOpen={isOpen}
          nested={false}
          onToggle={() => {}}
        />
      </CalendarGroupsHarness>
    );
    const { rerender } = render(ui(false));

    expect(screen.queryByText("Aspect")).toBeNull();
    expect(screen.getByTestId("calendar-group-pill").ariaLabel).toMatch(
      /^Aspect/u,
    );

    rerender(ui(true));

    expect(screen.getByText("Aspect")).toBeDefined();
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

  it("keeps an opened card's title where its closed pill drew it, over the card's border and padding", () => {
    render(
      <EventGroupCalendarCard
        group={GROUP}
        onToggle={vi.fn<() => void>()}
        isOpen
        nested
      />,
    );
    const card = screen.getByTestId("calendar-group-card");
    const title = screen.getByRole("button", { expanded: true });

    expect(card.classList).toContain("p-1");
    // The closed pill is 1.5rem with its own border, so 1.375rem inside.
    expect([...title.classList]).toStrictEqual(
      expect.arrayContaining(["-mx-1", "-mt-1", "h-5.5!", "w-auto!"]),
    );
  });

  it("reaches a span card's title over its border and padding as an opened card's does", () => {
    render(
      <EventGroupCalendarCard
        box="span"
        group={GROUP}
        isOpen={false}
        onToggle={vi.fn<() => void>()}
        nested
      />,
    );
    const card = screen.getByTestId("calendar-group-card");

    expect(card.classList).toContain("p-1");
    const title = screen.getByTestId("calendar-group-pill");

    expect([...title.classList]).toStrictEqual(
      expect.arrayContaining(["-mx-1", "-mt-1", "h-5.5!", "w-auto!"]),
    );
  });
});
