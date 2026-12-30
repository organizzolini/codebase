import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CalendarAllDayControl } from "./calendar-all-day-control";

import type { DayOpener } from "../../../../layout-calendar.types";
import type { CalendarAllDayControlProperties } from "./calendar-all-day-control";

function createProperties(
  overrides: Partial<CalendarAllDayControlProperties> = {},
): CalendarAllDayControlProperties {
  return {
    isOpen: false,
    onToggle: vi.fn<() => void>(),
    opening: {
      current: "week",
      day: "2026-06-21",
      onOpenDay: vi.fn<DayOpener>(),
    },
    ...overrides,
  };
}

describe(CalendarAllDayControl, () => {
  it("applies its class name", () => {
    render(
      <CalendarAllDayControl
        {...createProperties()}
        className="calendar-all-day-control"
      />,
    );

    expect(screen.getByTestId("calendar-all-day-control").className).toBe(
      "calendar-all-day-control",
    );
  });

  it.each([
    [false, "All day. Click to open. Right-click for other layouts.", "false"],
    [true, "All day. Click to close. Right-click for other layouts.", "true"],
  ])(
    "toggles on a click, saying what one does (open %s)",
    (isOpen, name, expanded) => {
      const onToggle = vi.fn<() => void>();

      render(
        <CalendarAllDayControl {...createProperties({ isOpen, onToggle })} />,
      );

      const button = screen.getByRole("button", { name });

      fireEvent.click(button);

      expect(button.getAttribute("aria-expanded")).toBe(expanded);
      expect(button.querySelector("svg")).not.toBeNull();
      expect(onToggle).toHaveBeenCalledTimes(1);
    },
  );

  it("offers no click with no groups to open", () => {
    render(
      <CalendarAllDayControl {...createProperties({ isOpen: undefined })} />,
    );

    const button = screen.getByRole("button", {
      name: "All day. Right-click for other layouts.",
    });

    expect(button.getAttribute("aria-expanded")).toBeNull();
    expect(button.querySelector("svg")).toBeNull();
  });

  it("is named by its date in full, which its short label begins", () => {
    render(
      <CalendarAllDayControl
        {...createProperties({ label: "Sun 21", name: "Sun 21, June 2026" })}
        isCurrent
      />,
    );

    const button = screen.getByRole("button", {
      name: /^Sun 21, June 2026\. /u,
    });

    expect(button.textContent).toBe("Sun 21");
    expect(button.className).toContain("bg-primary");
  });

  it("opens its day in another layout from its menu, which holds nothing else", () => {
    const onOpenDay = vi.fn<DayOpener>();

    render(
      <CalendarAllDayControl
        {...createProperties({
          opening: { current: "week", day: "2026-06-21", onOpenDay },
        })}
      />,
    );
    fireEvent.contextMenu(screen.getByRole("button"));

    expect(screen.queryAllByRole("menuitemradio")).toHaveLength(0);
    expect(
      screen.getAllByRole("menuitem").map((item) => item.textContent),
    ).toStrictEqual(["Open day", "Open month", "Open year"]);

    fireEvent.click(screen.getByRole("menuitem", { name: "Open month" }));

    expect(onOpenDay).toHaveBeenCalledExactlyOnceWith("month", "2026-06-21");
  });

  it("has no menu with nothing to open the layouts", () => {
    render(
      <CalendarAllDayControl
        {...createProperties({
          opening: { current: "week", day: "2026-06-21", onOpenDay: undefined },
        })}
      />,
    );
    fireEvent.contextMenu(screen.getByRole("button"));

    expect(screen.queryByRole("menu")).toBeNull();
  });
});
