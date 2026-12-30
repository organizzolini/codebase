import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CalendarPeriodButton } from "./calendar-period-button";

import type { DayOpener } from "../../../../layout-calendar.types";
import type { CalendarPeriodButtonProperties } from "./calendar-period-button";

function createProperties(
  overrides: Partial<CalendarPeriodButtonProperties> = {},
): CalendarPeriodButtonProperties {
  return {
    isOpen: false,
    onToggle: vi.fn<() => void>(),
    target: {
      current: "week",
      day: "2026-06-21",
      onOpenDay: vi.fn<DayOpener>(),
    },
    ...overrides,
  };
}

describe(CalendarPeriodButton, () => {
  it("applies its class name", () => {
    render(
      <CalendarPeriodButton
        {...createProperties()}
        className="calendar-period-button"
      />,
    );

    expect(screen.getByTestId("calendar-period-button").className).toBe(
      "calendar-period-button",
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
        <CalendarPeriodButton {...createProperties({ isOpen, onToggle })} />,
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
      <CalendarPeriodButton {...createProperties({ isOpen: undefined })} />,
    );

    const button = screen.getByRole("button", {
      name: "All day. Right-click for other layouts.",
    });

    expect(button.getAttribute("aria-expanded")).toBeNull();
    expect(button.querySelector("svg")).toBeNull();
  });

  it("is named by its date in full, which its short label begins", () => {
    render(
      <CalendarPeriodButton
        {...createProperties({
          children: "Sun 21",
          label: "Sun 21, June 2026",
        })}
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
      <CalendarPeriodButton
        {...createProperties({
          target: { current: "week", day: "2026-06-21", onOpenDay },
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
      <CalendarPeriodButton
        {...createProperties({
          target: { current: "week", day: "2026-06-21", onOpenDay: undefined },
        })}
      />,
    );
    fireEvent.contextMenu(screen.getByRole("button"));

    expect(screen.queryByRole("menu")).toBeNull();
  });
});
