import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CalendarAllDayControl } from "./calendar-all-day-control";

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
});
