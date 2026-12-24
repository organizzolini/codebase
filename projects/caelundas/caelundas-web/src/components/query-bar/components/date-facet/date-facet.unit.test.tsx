import { fireEvent, render, screen } from "@testing-library/react";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { DateFacet } from "./date-facet";

import type { DateRangeValue } from "./components/calendar-date-picker/calendar-date-picker.types";
import type { DateFacetProperties } from "./date-facet";

const PICKER = {
  onApply: vi.fn<() => void>(),
  range: { from: "2026-11-24", to: "2026-12-23" },
  timeZone: "UTC",
};

/**
 * Renders the panel over the picker, with what a test changes.
 */
function renderPanel(properties: Partial<DateFacetProperties> = {}): void {
  render(
    <DateFacet
      onClose={() => {}}
      picker={PICKER}
      {...properties}
    />,
  );
}

describe(DateFacet, () => {
  // The tree scrolls its active row into view, which jsdom cannot do.
  beforeAll(() => {
    globalThis.HTMLElement.prototype.scrollIntoView = vi.fn<() => void>();
  });

  afterAll(() => {
    Reflect.deleteProperty(HTMLElement.prototype, "scrollIntoView");
  });

  it("applies its class name", () => {
    render(
      <DateFacet
        className="date-facet"
        onClose={() => {}}
        picker={PICKER}
      />,
    );

    expect(screen.getByTestId("date-facet").className).toBe("date-facet");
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
    renderPanel({ picker: { ...PICKER, layout: "calendar-month" } });

    expect(screen.queryByRole("button", { name: "Day" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Half-year" })).toBeNull();
    expect(screen.getByRole("button", { name: "Month" })).toBeDefined();
  });

  it("does not render a weekday menu inside the date range picker", () => {
    renderPanel();

    expect(screen.queryByPlaceholderText("Search weekdays...")).toBeNull();
  });
});
