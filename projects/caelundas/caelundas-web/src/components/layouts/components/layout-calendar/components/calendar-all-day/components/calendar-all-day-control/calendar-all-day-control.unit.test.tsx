import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CalendarAllDayControl } from "./calendar-all-day-control";

import type { DayOpener } from "../../../../layout-calendar.types";
import type { AllDayMode } from "../../calendar-all-day.types";

describe(CalendarAllDayControl, () => {
  it("applies its class name", () => {
    render(
      <CalendarAllDayControl
        className="calendar-all-day-control"
        mode="grouped"
        onModeChange={vi.fn<(mode: AllDayMode) => void>()}
      />,
    );

    expect(screen.getByTestId("calendar-all-day-control").className).toBe(
      "calendar-all-day-control",
    );
  });

  it("steps to the next state on a click", () => {
    const onModeChange = vi.fn<(mode: AllDayMode) => void>();

    render(
      <CalendarAllDayControl
        mode="grouped"
        onModeChange={onModeChange}
      />,
    );

    fireEvent.click(screen.getByRole("button"));

    expect(onModeChange).toHaveBeenCalledWith("expanded");
  });

  it("is named by its date in full, which its short label begins", () => {
    render(
      <CalendarAllDayControl
        label="Sun 21"
        mode="contracted"
        name="Sun 21, June 2026"
        onModeChange={() => {}}
        isCurrent
      />,
    );

    const button = screen.getByRole("button", {
      name: "Sun 21, June 2026: Icon. Click for Name. Right-click to choose.",
    });

    expect(button.textContent).toBe("Sun 21");
    expect(button.className).toContain("bg-primary");
  });

  it("opens its day in another layout from its menu, after the three states", () => {
    const onOpenDay = vi.fn<DayOpener>();

    render(
      <CalendarAllDayControl
        mode="grouped"
        onModeChange={() => {}}
        opening={{ current: "week", day: "2026-06-21", onOpenDay }}
      />,
    );
    fireEvent.contextMenu(screen.getByRole("button"));

    expect(screen.getAllByRole("menuitemradio")).toHaveLength(3);
    expect(
      screen.getAllByRole("menuitem").map((item) => item.textContent),
    ).toStrictEqual(["Open day", "Open month", "Open year"]);

    fireEvent.click(screen.getByRole("menuitem", { name: "Open month" }));

    expect(onOpenDay).toHaveBeenCalledExactlyOnceWith("month", "2026-06-21");
  });

  it("lists no layouts with nothing to open them", () => {
    render(
      <CalendarAllDayControl
        mode="grouped"
        onModeChange={() => {}}
        opening={{ current: "week", day: "2026-06-21", onOpenDay: undefined }}
      />,
    );
    fireEvent.contextMenu(screen.getByRole("button"));

    expect(screen.getAllByRole("menuitemradio")).toHaveLength(3);
    expect(screen.queryAllByRole("menuitem")).toHaveLength(0);
  });
});
