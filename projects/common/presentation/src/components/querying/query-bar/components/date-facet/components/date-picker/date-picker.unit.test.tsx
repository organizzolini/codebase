import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { DatePicker } from "./date-picker";

import type { DateRangeValue } from "./date-picker.types";

const RANGE = { from: "2026-11-24", to: "2026-12-23" };

describe(DatePicker, () => {
  it("applies its class name", () => {
    render(
      <DatePicker
        className="date-picker"
        onApply={() => {}}
        onClose={() => {}}
        range={RANGE}
        timeZone="UTC"
      />,
    );

    expect(screen.getByTestId("date-picker").className).toBe("date-picker");
  });

  it("applies a whole month at once and closes", () => {
    const onApply = vi.fn<(range: DateRangeValue) => void>();
    const onClose = vi.fn<() => void>();

    render(
      <DatePicker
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

  it("hides the modes smaller than the smallest", () => {
    render(
      <DatePicker
        onApply={() => {}}
        onClose={() => {}}
        range={RANGE}
        smallest="month"
        timeZone="UTC"
      />,
    );

    expect(screen.queryByRole("button", { name: "Day" })).toBeNull();
    expect(screen.getByRole("button", { name: "Month" })).toBeDefined();
  });

  it("draws what it is given beneath the picker", () => {
    render(
      <DatePicker
        onApply={() => {}}
        onClose={() => {}}
        range={RANGE}
        timeZone="UTC"
      >
        <p>Beneath</p>
      </DatePicker>,
    );

    expect(screen.getByText("Beneath")).toBeDefined();
  });
});
