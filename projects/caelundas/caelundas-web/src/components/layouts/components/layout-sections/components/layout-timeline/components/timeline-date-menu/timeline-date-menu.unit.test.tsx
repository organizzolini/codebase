import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { TimelineDateMenu } from "./timeline-date-menu";

import type { DayOpener } from "../../../../../layout-calendar/layout-calendar.types";

const START = Date.parse("2026-06-21T00:00:00.000Z");

function renderMenu(onOpenDay?: DayOpener): void {
  render(
    <TimelineDateMenu
      current="month"
      onOpenDay={onOpenDay}
      timeZone="UTC"
    >
      <div data-slot="gantt-timeline-header">
        <div
          ref={(axis) => {
            if (axis !== null) {
              axis.getBoundingClientRect = () => new DOMRect(0, 0, 100, 32);
            }
          }}
          data-gantt-axis=""
          data-gantt-range-end={START + 86_400_000}
          data-gantt-range-start={START}
        >
          21
        </div>
      </div>
      <p>Row</p>
    </TimelineDateMenu>,
  );
}

/** Presses the right button on an element, as a mouse does. */
function rightClick(name: string): void {
  fireEvent.pointerDown(screen.getByText(name), { button: 2 });
  fireEvent.contextMenu(screen.getByText(name));
}

describe(TimelineDateMenu, () => {
  it("applies its class name", () => {
    render(
      <TimelineDateMenu
        className="timeline-date-menu"
        current="month"
        onOpenDay={undefined}
        timeZone="UTC"
      >
        Row
      </TimelineDateMenu>,
    );

    expect(screen.getByTestId("timeline-date-menu").className).toBe(
      "timeline-date-menu",
    );
  });

  it("opens the day right-clicked at another scale, named in its menu", () => {
    const onOpenDay = vi.fn<DayOpener>();

    renderMenu(onOpenDay);
    rightClick("21");

    expect(screen.getByText("Sun 21, June 2026")).toBeDefined();
    expect(
      screen.getAllByRole("menuitem").map((item) => item.textContent),
    ).toStrictEqual(["Open day", "Open week", "Open year"]);

    fireEvent.click(screen.getByRole("menuitem", { name: "Open day" }));

    expect(onOpenDay).toHaveBeenCalledExactlyOnceWith("day", "2026-06-21");
  });

  it("leaves a right click on the rows to the browser", () => {
    renderMenu(vi.fn<DayOpener>());
    rightClick("21");
    fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
    fireEvent.pointerDown(screen.getByText("Row"), { button: 2 });

    // Not prevented, so the browser's own menu opens.
    expect(fireEvent.contextMenu(screen.getByText("Row"))).toBe(true);
  });

  it("has no menu with nothing to open a day", () => {
    renderMenu();
    rightClick("21");

    expect(screen.queryByRole("menu")).toBeNull();
  });
});
