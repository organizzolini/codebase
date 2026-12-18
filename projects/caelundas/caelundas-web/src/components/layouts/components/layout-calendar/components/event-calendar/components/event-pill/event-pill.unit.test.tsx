import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CalendarSymbolsContext } from "../../../../../tag-lead/components/event-glyphs/calendar-symbols.constants";

import { EventPill } from "./event-pill";

import type { CalendarEventRecord } from "../../../../../../../index-calendar/components/layout-groups-provider/hooks/use-kept-groups/events-api.types";

const EVENT: CalendarEventRecord = {
  color: null,
  durationMinutes: 0,
  end: new Date("2026-03-03T10:00:00.000Z"),
  groups: [],
  id: "event-mars-square-saturn",
  name: "♂ □ ♄ Mars perfective square Saturn",
  note: "Mars perfective square Saturn",
  start: new Date("2026-03-03T10:00:00.000Z"),
  tags: [],
  timezone: "America/New_York",
};

describe(EventPill, () => {
  it("applies its class name", () => {
    render(
      <EventPill
        className="event-pill"
        event={EVENT}
      />,
    );

    expect(screen.getByTestId("event-pill").className).toBe("event-pill");
    expect(screen.getByTestId("calendar-event-pill").className).toBe(
      "event-pill",
    );
  });

  it("draws the glyphs alone", () => {
    render(<EventPill event={EVENT} />);

    expect(screen.getByTestId("event-glyphs").className).not.toContain(
      "sr-only",
    );
    expect(screen.getByText("Mars perfective square Saturn.").className).toBe(
      "sr-only",
    );
  });

  it("spells out the name and description for a screen reader", () => {
    render(
      <EventPill
        description="Aspect / Simple. Instant"
        event={EVENT}
      />,
    );

    expect(
      screen.getByText(
        "Mars perfective square Saturn. Aspect / Simple. Instant",
      ).className,
    ).toBe("sr-only");
  });

  it("draws an event with no glyphs by its name, said once", () => {
    render(
      <EventPill
        description="Duration"
        event={{ ...EVENT, name: "Mars Retrograde", note: "" }}
      />,
    );

    expect(screen.getAllByText("Mars Retrograde")).toHaveLength(1);
    expect(screen.getByText("Duration").className).toBe("sr-only");
  });

  it("draws the glyphs as icons, or as emoji when the symbols are emojis", () => {
    const { container, rerender } = render(<EventPill event={EVENT} />);

    expect(container.querySelectorAll("[data-icon]").length).toBeGreaterThan(0);

    rerender(
      <CalendarSymbolsContext value="emojis">
        <EventPill event={EVENT} />
      </CalendarSymbolsContext>,
    );

    expect(container.querySelectorAll("[data-icon]")).toHaveLength(0);
    expect(screen.getByText("♂□♄")).toBeDefined();
  });

  it("draws symbols larger than a name, in glyphs or emojis", () => {
    const { rerender } = render(<EventPill event={EVENT} />);

    expect(screen.getByTestId("calendar-event-symbols").className).toContain(
      "text-[1.4em]",
    );

    rerender(
      <CalendarSymbolsContext value="emojis">
        <EventPill event={EVENT} />
      </CalendarSymbolsContext>,
    );

    expect(screen.getByTestId("calendar-event-symbols").className).toContain(
      "text-[1.4em]",
    );

    rerender(
      <EventPill event={{ ...EVENT, name: "Mars Retrograde", note: "" }} />,
    );

    expect(screen.queryByTestId("calendar-event-symbols")).toBeNull();
  });
});
