import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { DatePickerFooter } from "./date-picker-footer";

const RANGE = { from: "2026-11-24", to: "2026-12-23" };

describe(DatePickerFooter, () => {
  it("applies its class name", () => {
    render(
      <DatePickerFooter
        className="date-picker-footer"
        mode="day"
        onToday={() => {}}
        range={RANGE}
      />,
    );

    expect(screen.getByTestId("date-picker-footer").className).toBe(
      "date-picker-footer",
    );
  });

  it("says the range and how many days it holds", () => {
    const { rerender } = render(
      <DatePickerFooter
        mode="day"
        onToday={() => {}}
        range={RANGE}
      />,
    );

    expect(screen.getByText(/2026-11-24 – 2026-12-23/u)).toBeDefined();
    expect(screen.getByText("30 days")).toBeDefined();

    rerender(
      <DatePickerFooter
        mode="day"
        onToday={() => {}}
        range={{ from: "2026-11-24", to: "2026-11-24" }}
      />,
    );

    expect(screen.getByText("1 day")).toBeDefined();
  });

  it("has no Apply or Cancel, only Today", () => {
    const onToday = vi.fn<() => void>();

    render(
      <DatePickerFooter
        mode="day"
        onToday={onToday}
        range={RANGE}
      />,
    );

    expect(screen.queryByRole("button", { name: "Apply" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Cancel" })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Today" }));

    expect(onToday).toHaveBeenCalledTimes(1);
  });

  it("shows a hint only when given one", () => {
    const { rerender } = render(
      <DatePickerFooter
        mode="day"
        onToday={() => {}}
        range={RANGE}
      />,
    );

    expect(screen.queryByText("Shows the month of the start")).toBeNull();

    rerender(
      <DatePickerFooter
        hint="Shows the month of the start"
        mode="day"
        onToday={() => {}}
        range={RANGE}
      />,
    );

    expect(screen.getByText("Shows the month of the start")).toBeDefined();
  });

  it.each([
    ["day", "Today"],
    ["week", "This week"],
    ["month", "This month"],
    ["year", "This year"],
  ] as const)("names the current %s", (mode, name) => {
    render(
      <DatePickerFooter
        mode={mode}
        onToday={() => {}}
        range={RANGE}
      />,
    );

    expect(screen.getByRole("button", { name })).toBeDefined();
  });
});
