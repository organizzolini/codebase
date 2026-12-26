import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CalendarSymbolsContext } from "../../../../../calendar-page/components/index-calendar/components/event-glyphs/calendar-symbols.constants";

import { EventRow } from "./event-row";

describe(EventRow, () => {
  it("applies its class name", () => {
    render(
      <EventRow
        className="event-row"
        record={{
          attributes: [],
          color: null,
          durationMinutes: 0,
          end: new Date("2026-03-04T15:20:00.000Z"),
          id: "event-mars-conjunct-venus",
          name: "Mars Conjunct Venus",
          note: "Mars and Venus meet",
          start: new Date("2026-03-04T15:20:00.000Z"),
          timezone: "America/New_York",
        }}
        timeZone="America/New_York"
      />,
    );

    expect(screen.getByTestId("event-row").className).toBe("event-row");
  });

  const symbolic = {
    attributes: [],
    color: null,
    durationMinutes: 0,
    end: new Date("2026-03-04T15:20:00.000Z"),
    groups: [],
    id: "event-mars-conjunct-venus",
    name: "♂️☌♀️ Mars Conjunct Venus",
    note: "Mars Conjunct Venus",
    start: new Date("2026-03-04T15:20:00.000Z"),
    timezone: "America/New_York",
  };

  it("draws the symbols as icons by default setting of glyphs", () => {
    render(
      <CalendarSymbolsContext value="glyphs">
        <EventRow
          record={symbolic}
          timeZone="America/New_York"
        />
      </CalendarSymbolsContext>,
    );

    expect(screen.getByTestId("event-glyphs").dataset["testid"]).toBe(
      "event-glyphs",
    );
    expect(screen.getByText("Mars Conjunct Venus").textContent).toBe(
      "Mars Conjunct Venus",
    );
  });

  it("writes the symbols as emojis when the setting says so", () => {
    render(
      <CalendarSymbolsContext value="emojis">
        <EventRow
          record={symbolic}
          timeZone="America/New_York"
        />
      </CalendarSymbolsContext>,
    );

    expect(screen.queryByTestId("event-glyphs")).toBeNull();
    expect(screen.getByText("♂️☌♀️").textContent).toBe("♂️☌♀️");
  });

  it("draws the duration and the attributes as pills", () => {
    render(
      <EventRow
        record={{
          ...symbolic,
          attributes: [
            {
              depth: 1,
              id: "simple-aspect",
              name: "Simple Aspect",
              names: ["Simple Aspect", "Conjunct"],
              path: "simple-aspect_conjunct",
            },
          ],
        }}
        timeZone="America/New_York"
      />,
    );

    expect(
      screen.getByText("Simple Aspect").closest("li")?.dataset["path"],
    ).toBe("simple-aspect_conjunct");
    expect(screen.getByText("Instant").textContent).toBe("Instant");
  });

  it("gives the start and end of an event that lasts", () => {
    render(
      <EventRow
        record={{
          ...symbolic,
          durationMinutes: 90,
          end: new Date("2026-03-04T16:50:00.000Z"),
        }}
        timeZone="America/New_York"
      />,
    );

    expect(
      screen.getByText("Mar 4, 10:20 AM – Mar 4, 11:50 AM · 1 hour, 30 minutes")
        .textContent,
    ).toContain("10:20 AM – Mar 4, 11:50 AM");
  });

  it("says Ongoing in place of the time for an event that began before the list", () => {
    render(
      <EventRow
        record={symbolic}
        timeZone="America/New_York"
        ongoing
      />,
    );

    expect(screen.getByText("Ongoing").textContent).toBe("Ongoing");
    expect(
      screen.getByRole("article", { name: /ongoing$/u }).textContent,
    ).toContain("Ongoing");
  });
});
