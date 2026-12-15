import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { createRecord } from "../../../../../../../../../testing/calendar/calendar-records";

import { CalendarMonthBand } from "./calendar-month-band";

import type { CalendarMonthBandProperties } from "./calendar-month-band";

const GROUPING = [{ field: "tag:*", tags: ["a"] }];
const EVENTS = [
  createRecord("a", "2026-03-10T10:00:00Z"),
  createRecord("b", "2026-03-10T11:00:00Z"),
];

function createProperties(
  overrides: Partial<CalendarMonthBandProperties> = {},
): CalendarMonthBandProperties {
  return {
    day: "2026-03-01",
    events: EVENTS,
    groupColors: undefined,
    grouping: GROUPING,
    kind: "month",
    label: "March",
    mode: "contracted",
    onModeChange: vi.fn<CalendarMonthBandProperties["onModeChange"]>(),
    timeZone: "UTC",
    ...overrides,
  };
}

describe(CalendarMonthBand, () => {
  it("applies its class name", () => {
    render(
      <CalendarMonthBand
        {...createProperties()}
        className="calendar-month-band"
      />,
    );

    expect(screen.getByTestId("calendar-all-month-bar").className).toContain(
      "calendar-month-band",
    );
  });

  it("names its bar for its label and kind, and holds the state it is given", () => {
    render(
      <CalendarMonthBand
        {...createProperties({
          kind: "week",
          label: "Week 11",
          mode: "grouped",
        })}
      />,
    );

    const bar = screen.getByTestId("calendar-all-week-bar");

    expect(bar.getAttribute("aria-label")).toBe("Week 11");
    expect(bar.dataset["mode"]).toBe("grouped");
  });

  it("draws nothing when no event runs through its span", () => {
    render(<CalendarMonthBand {...createProperties({ events: [] })} />);

    expect(screen.queryByTestId("calendar-all-month-bar")).toBeNull();
  });

  it("draws the groups as icons when slim, and as open groups otherwise", () => {
    const { rerender } = render(<CalendarMonthBand {...createProperties()} />);

    expect(screen.getByTestId("calendar-all-day-icons")).toBeDefined();
    expect(screen.queryByTestId("calendar-open-groups")).toBeNull();

    rerender(<CalendarMonthBand {...createProperties({ mode: "expanded" })} />);

    expect(screen.getByTestId("calendar-open-groups")).toBeDefined();
    expect(screen.queryByTestId("calendar-all-day-icons")).toBeNull();
  });

  it("draws an event that carries two roots in the group of each", () => {
    render(
      <CalendarMonthBand
        {...createProperties({
          events: [
            createRecord("a", "2026-03-10T10:00:00Z", undefined, [
              "Aspect",
              "Sign",
            ]),
          ],
        })}
      />,
    );

    expect(
      screen
        .getAllByTestId("calendar-group-pill")
        .map((pill) => pill.ariaLabel),
    ).toStrictEqual(["Aspect, 1 events", "Sign, 1 events"]);
  });

  it("asks for the next state when its button is clicked", () => {
    const onModeChange = vi.fn<CalendarMonthBandProperties["onModeChange"]>();

    render(<CalendarMonthBand {...createProperties({ onModeChange })} />);
    fireEvent.click(
      within(screen.getByTestId("calendar-all-day-control")).getByRole(
        "button",
      ),
    );

    expect(onModeChange).toHaveBeenCalledExactlyOnceWith("grouped");
  });
});
