import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CalendarDatePicker } from "./calendar-date-picker";

import type { DateRangeValue } from "./calendar-date-picker.types";

const RANGE = { from: "2026-11-24", to: "2026-12-23" };

describe(CalendarDatePicker, () => {
  it("applies its class name", () => {
    render(
      <CalendarDatePicker
        className="calendar-date-picker"
        onApply={() => {}}
        onClose={() => {}}
        range={RANGE}
        timeZone="UTC"
      />,
    );

    expect(screen.getByTestId("calendar-date-picker").className).toBe(
      "calendar-date-picker",
    );
  });

  it("applies a whole month at once and closes", () => {
    const onApply = vi.fn<(range: DateRangeValue) => void>();
    const onClose = vi.fn<() => void>();

    render(
      <CalendarDatePicker
        onApply={onApply}
        onClose={onClose}
        range={RANGE}
        timeZone="UTC"
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Month" }));
    fireEvent.click(screen.getByRole("button", { name: "Mar" }));

    expect(onApply).toHaveBeenCalledExactlyOnceWith({
      from: "2026-03-01",
      to: "2026-03-31",
    });
    expect(onClose).toHaveBeenCalledExactlyOnceWith();
  });

  it("hides the modes its layout cannot show", () => {
    render(
      <CalendarDatePicker
        layout="calendar-month"
        onApply={() => {}}
        onClose={() => {}}
        range={RANGE}
        timeZone="UTC"
      />,
    );

    expect(screen.queryByRole("button", { name: "Day" })).toBeNull();
    expect(screen.getByRole("button", { name: "Month" })).toBeDefined();
  });

  it("draws what it is given beneath the picker", () => {
    render(
      <CalendarDatePicker
        onApply={() => {}}
        onClose={() => {}}
        range={RANGE}
        timeZone="UTC"
      >
        <p>Beneath</p>
      </CalendarDatePicker>,
    );

    expect(screen.getByText("Beneath")).toBeDefined();
  });
});
