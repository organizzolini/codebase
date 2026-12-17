import { fireEvent, render, screen } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { FilterFacetDateRange } from "./filter-facet-date-range";

import type { DateRangeValue } from "../calendar-date-picker/calendar-date-picker.types";
import type { FilterFacetDateRangeProperties } from "./filter-facet-date-range";

const PICKER = {
  onApply: vi.fn<() => void>(),
  range: { from: "2026-11-24", to: "2026-12-23" },
  timeZone: "UTC",
};

/**
 * Renders the panel over the picker, with what a test changes.
 */
function renderPanel(
  properties: Partial<FilterFacetDateRangeProperties> = {},
): void {
  render(
    <FilterFacetDateRange
      onClose={() => {}}
      picker={PICKER}
      {...properties}
    />,
  );
}

describe(FilterFacetDateRange, () => {
  // The tree scrolls its active row into view, which jsdom cannot do.
  beforeAll(() => {
    globalThis.HTMLElement.prototype.scrollIntoView = vi.fn<() => void>();
  });

  it("applies its class name", () => {
    render(
      <FilterFacetDateRange
        className="filter-facet-date-range"
        onClose={() => {}}
        picker={PICKER}
      />,
    );

    expect(screen.getByTestId("filter-facet-date-range").className).toBe(
      "filter-facet-date-range",
    );
  });

  it("applies a whole month at once and closes", () => {
    const onApply = vi.fn<(range: DateRangeValue) => void>();
    const onClose = vi.fn<() => void>();

    renderPanel({ onClose, picker: { ...PICKER, onApply } });
    fireEvent.click(screen.getByRole("button", { name: "Month" }));
    fireEvent.click(screen.getByRole("button", { name: "Mar" }));

    expect(onApply).toHaveBeenCalledExactlyOnceWith({
      from: "2026-03-01",
      to: "2026-03-31",
    });
    expect(onClose).toHaveBeenCalledExactlyOnceWith();
  });

  it("hides the modes its layout cannot show", () => {
    renderPanel({ picker: { ...PICKER, layout: "month" } });

    expect(screen.queryByRole("button", { name: "Day" })).toBeNull();
    expect(screen.getByRole("button", { name: "Month" })).toBeDefined();
  });

  it("offers the weekdays beneath the picker when it is given them", async () => {
    const onValueChange = vi.fn<(value: string[]) => void>();

    renderPanel({
      weekday: {
        items: [{ label: "Monday", value: "weekday|1" }],
        onValueChange,
        placeholder: "Search weekday...",
        value: [],
      },
    });
    fireEvent.click(await screen.findByText("Monday"));

    expect(onValueChange).toHaveBeenCalledExactlyOnceWith(["weekday|1"]);
  });

  it("offers no weekdays without them", () => {
    renderPanel();

    expect(screen.queryByPlaceholderText("Search weekday...")).toBeNull();
  });
});
