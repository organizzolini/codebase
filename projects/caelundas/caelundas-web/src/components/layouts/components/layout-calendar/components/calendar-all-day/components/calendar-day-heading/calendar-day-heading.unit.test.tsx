import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { groupNode } from "../../../../../../../../../testing/calendar/calendar-builders";
import { CalendarGroupsHarness } from "../../../../../../../../../testing/calendar/calendar-groups";

import { CalendarDayHeading } from "./calendar-day-heading";

import type { DayOpener } from "../../../../layout-calendar.types";
import type { CalendarDayHeadingProperties } from "./calendar-day-heading";

const HEADING: CalendarDayHeadingProperties = {
  current: "week",
  day: "2026-03-03",
  groups: [groupNode({ id: "Aspect", label: "Aspect" })],
  onOpenDay: undefined,
  place: "2026-03-03",
};

/** A heading over a day with a group. */
function renderHeading(
  overrides: Partial<CalendarDayHeadingProperties> = {},
): HTMLElement {
  render(
    <CalendarGroupsHarness groups={[]}>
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
      {
        wrapper: ({ children }) => (
          <CalendarGroupsHarness groups={[]}>{children}</CalendarGroupsHarness>
        ),
      },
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

  it.each([[[]], [null]])("has nothing to open for the groups %j", (groups) => {
    expect(renderHeading({ groups }).getAttribute("aria-expanded")).toBeNull();
  });

  it("opens its day in another layout from its menu", () => {
    const onOpenDay = vi.fn<DayOpener>();

    fireEvent.contextMenu(renderHeading({ onOpenDay }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Open day" }));

    expect(onOpenDay).toHaveBeenCalledExactlyOnceWith("day", "2026-03-03");
  });
});
