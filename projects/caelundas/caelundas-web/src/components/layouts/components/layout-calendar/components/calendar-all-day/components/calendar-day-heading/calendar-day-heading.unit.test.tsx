import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  CalendarGroupsHarness,
  createLoadedGroup,
} from "../../../../../../../../../testing/calendar/calendar-groups";

import { CalendarDayHeading } from "./calendar-day-heading";

import type { DayOpener } from "../../../../layout-calendar.types";
import type { CalendarDayHeadingProperties } from "./calendar-day-heading";

// The spans of Tuesday the 3rd, Wednesday the 4th, then their whole week.
const SPANS = [
  { first: "2026-03-02", last: "2026-03-04" },
  { first: "2026-03-03", last: "2026-03-05" },
  { first: "2026-02-28", last: "2026-03-08" },
];
const HEADING = {
  current: "week",
  day: "2026-03-03",
  onOpenDay: undefined,
  timeZone: "UTC",
} as const;

/** A heading over a day with a group, and one whose only group runs all week. */
function renderHeading(
  overrides: Partial<CalendarDayHeadingProperties> = {},
): HTMLElement {
  render(
    <CalendarGroupsHarness
      grouping={{ facets: ["id"] }}
      groups={[createLoadedGroup("Aspect", { spanCounts: [2, 1, 1] })]}
      spans={SPANS}
    >
      <CalendarDayHeading
        {...HEADING}
        {...overrides}
      />
    </CalendarGroupsHarness>,
  );

  return screen.getByRole("button");
}

describe(CalendarDayHeading, () => {
  it("applies its class name", () => {
    render(
      <CalendarDayHeading
        {...HEADING}
        className="calendar-day-heading"
      />,
    );

    expect(screen.getByTestId("calendar-day-heading").className).toBe(
      "calendar-day-heading",
    );
  });

  it("opens and closes its own day's groups", () => {
    const button = renderHeading();

    expect(button.textContent).toBe("Tue 3");
    expect(button.getAttribute("aria-expanded")).toBe("false");

    fireEvent.click(button);

    expect(button.getAttribute("aria-expanded")).toBe("true");

    fireEvent.click(button);

    expect(button.getAttribute("aria-expanded")).toBe("false");
  });

  it("has nothing to open where every group runs through the whole week", () => {
    expect(
      renderHeading({ day: "2026-03-04" }).getAttribute("aria-expanded"),
    ).toBeNull();
  });

  it("opens every group running through the day in the day view, which has no week", () => {
    expect(
      renderHeading({ current: "day", day: "2026-03-04" }).getAttribute(
        "aria-expanded",
      ),
    ).toBe("false");
  });

  it("opens its day in another layout from its menu", () => {
    const onOpenDay = vi.fn<DayOpener>();

    fireEvent.contextMenu(renderHeading({ onOpenDay }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Open day" }));

    expect(onOpenDay).toHaveBeenCalledExactlyOnceWith("day", "2026-03-03");
  });
});
