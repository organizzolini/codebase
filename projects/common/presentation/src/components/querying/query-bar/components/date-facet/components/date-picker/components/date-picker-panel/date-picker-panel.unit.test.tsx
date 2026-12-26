import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DatePickerPanel } from "./date-picker-panel";

import type { DatePickerMode, DateRangeValue } from "../../date-picker.types";

const RANGE = { from: "2026-11-24", to: "2026-12-23" };

/** Renders the panel, handing back the Apply and close handlers. */
function renderPanel(smallest?: DatePickerMode): {
  onApply: (range: DateRangeValue) => void;
  onClose: () => void;
} {
  const onApply = vi.fn<(range: DateRangeValue) => void>();
  const onClose = vi.fn<() => void>();

  render(
    <DatePickerPanel
      onApply={onApply}
      onClose={onClose}
      range={RANGE}
      smallest={smallest}
      timeZone="UTC"
    />,
  );

  return { onApply, onClose };
}

describe(DatePickerPanel, () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(Date.UTC(2026, 10, 24, 12)));
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.useRealTimers();
  });

  it("applies its class name", () => {
    render(
      <DatePickerPanel
        className="date-picker-panel"
        onApply={() => {}}
        onClose={() => {}}
        range={RANGE}
        timeZone="UTC"
      />,
    );

    expect(screen.getByTestId("date-picker-panel").className).toBe(
      "date-picker-panel",
    );
  });

  it("opens on the mode whose span the range is", () => {
    render(
      <DatePickerPanel
        onApply={() => {}}
        onClose={() => {}}
        range={{ from: "2026-12-01", to: "2026-12-31" }}
        timeZone="UTC"
      />,
    );

    expect(
      screen
        .getByRole("button", { name: "Month" })
        .getAttribute("aria-pressed"),
    ).toBe("true");
    expect(
      screen.getByRole("button", { name: "Day" }).getAttribute("aria-pressed"),
    ).toBe("false");
  });

  it("has no Apply or Cancel", () => {
    renderPanel();

    expect(screen.queryByRole("button", { name: "Apply" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Cancel" })).toBeNull();
  });

  it("offers no presets or time fields", () => {
    renderPanel();

    expect(screen.queryByRole("button", { name: "Last month" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Next 90 days" })).toBeNull();
    expect(screen.queryByTestId("date-picker-time-fields")).toBeNull();
  });

  it("applies the first day alone, then the range on the second click", () => {
    const { onApply, onClose } = renderPanel();

    fireEvent.click(
      screen.getByRole("button", { name: /November 9th, 2026/u }),
    );

    expect(onApply).toHaveBeenLastCalledWith({
      from: "2026-11-09",
      to: "2026-11-09",
    });
    expect(onClose).not.toHaveBeenCalled();

    fireEvent.click(
      screen.getByRole("button", { name: /November 3rd, 2026/u }),
    );

    expect(onApply).toHaveBeenLastCalledWith({
      from: "2026-11-03",
      to: "2026-11-09",
    });
    expect(onApply).toHaveBeenCalledTimes(2);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("picks the day clicked alone and closes when a day is the smallest", () => {
    const { onApply, onClose } = renderPanel("day");

    fireEvent.click(
      screen.getByRole("button", { name: /November 9th, 2026/u }),
    );

    expect(onApply).toHaveBeenCalledExactlyOnceWith({
      from: "2026-11-09",
      to: "2026-11-09",
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("applies a whole week from its pill and closes", () => {
    const { onApply, onClose } = renderPanel();

    fireEvent.click(screen.getByRole("button", { name: "Week" }));
    fireEvent.click(screen.getByRole("button", { name: "Nov 8 – 14" }));

    expect(onApply).toHaveBeenCalledWith({
      from: "2026-11-08",
      to: "2026-11-14",
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("applies a whole month and a year from their grids", () => {
    const { onApply, onClose } = renderPanel();

    fireEvent.click(screen.getByRole("button", { name: "Month" }));
    fireEvent.click(screen.getByRole("button", { name: "Mar" }));

    expect(onApply).toHaveBeenLastCalledWith({
      from: "2026-03-01",
      to: "2026-03-31",
    });

    fireEvent.click(screen.getByRole("button", { name: "Year" }));
    fireEvent.click(screen.getByRole("button", { name: "2027" }));

    expect(onApply).toHaveBeenLastCalledWith({
      from: "2027-01-01",
      to: "2027-12-31",
    });
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it.each([
    ["Week", "This week", "this-week", "2026-11-22", "2026-11-28"],
    ["Month", "This month", "this-month", "2026-11-01", "2026-11-30"],
    ["Year", "This year", "this-year", "2026-01-01", "2026-12-31"],
  ])("applies the word of the %s from %s", (mode, name, word, from, to) => {
    const { onApply, onClose } = renderPanel();

    fireEvent.click(screen.getByRole("button", { name: mode }));
    fireEvent.click(screen.getByRole("button", { name }));

    expect(onApply).toHaveBeenCalledExactlyOnceWith({ from, to, word });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("applies today's date from Today in the day mode, without a word", () => {
    const { onApply } = renderPanel();

    fireEvent.click(screen.getByRole("button", { name: "Day" }));
    fireEvent.click(screen.getByRole("button", { name: "Today" }));

    expect(onApply).toHaveBeenCalledExactlyOnceWith({
      from: "2026-11-24",
      to: "2026-11-24",
    });
  });

  it("takes a word's days from the reader's zone, not the range's", () => {
    vi.stubEnv("TZ", "Pacific/Auckland");
    // Still November in the range's zone, already December in Auckland.
    vi.setSystemTime(new Date("2026-11-30T20:00:00Z"));

    const { onApply } = renderPanel();

    fireEvent.click(screen.getByRole("button", { name: "Month" }));
    fireEvent.click(screen.getByRole("button", { name: "This month" }));

    expect(onApply).toHaveBeenCalledExactlyOnceWith({
      from: "2026-12-01",
      to: "2026-12-31",
      word: "this-month",
    });
  });

  it("offers neither Day nor Week past a month, and says what shows", () => {
    renderPanel("month");

    expect(screen.queryByRole("button", { name: "Day" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Week" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Today" })).toBeNull();
    expect(
      screen
        .getByRole("button", { name: "Month" })
        .getAttribute("aria-pressed"),
    ).toBe("true");

    fireEvent.click(screen.getByRole("button", { name: "Year" }));

    expect(
      screen.getByText("Only the month of the start is shown."),
    ).toBeDefined();
  });

  it("offers Week pills but no Day past a week", () => {
    renderPanel("week");

    expect(screen.queryByRole("button", { name: "Day" })).toBeNull();
    expect(screen.getByTestId("date-picker-weeks")).toBeDefined();
  });
});
