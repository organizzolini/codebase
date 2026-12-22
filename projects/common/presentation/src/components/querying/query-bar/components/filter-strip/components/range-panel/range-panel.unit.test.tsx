import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { RangePanel } from "./range-panel";

import type { QueryRangeBounds } from "../../../../query-bar.types";

// 🔐 Private Functions

/** Renders the panel and returns what Apply calls, with its boxes. */
function renderPanel(bounds: QueryRangeBounds): {
  apply: HTMLButtonElement;
  below: HTMLInputElement;
  from: HTMLInputElement;
  onApply: (next: QueryRangeBounds) => void;
} {
  const onApply = vi.fn<(next: QueryRangeBounds) => void>();

  render(
    <RangePanel
      bounds={bounds}
      onApply={onApply}
    />,
  );

  return {
    apply: screen.getByRole<HTMLButtonElement>("button", { name: "Apply" }),
    below: screen.getByRole<HTMLInputElement>("spinbutton", { name: "Below" }),
    from: screen.getByRole<HTMLInputElement>("spinbutton", { name: "From" }),
    onApply,
  };
}

describe(RangePanel, () => {
  it("writes only on Apply", () => {
    const { apply, below, from, onApply } = renderPanel({ start: 4 });

    expect(from.value).toBe("4");
    expect(below.value).toBe("");

    fireEvent.change(below, { target: { value: "9" } });

    expect(onApply).not.toHaveBeenCalled();

    fireEvent.click(apply);

    expect(onApply).toHaveBeenCalledExactlyOnceWith({ end: 9, start: 4 });
  });

  it("writes on Enter, which submits its form, leaving an empty box open", () => {
    const { from, onApply } = renderPanel({ end: 9, start: 4 });

    fireEvent.change(from, { target: { value: "" } });
    fireEvent.submit(from);

    expect(onApply).toHaveBeenCalledExactlyOnceWith({ end: 9 });
  });

  it.each(["4", "3"])(
    "refuses to write while From is not below Below %s",
    (end) => {
      const { apply, below, from, onApply } = renderPanel({ start: 4 });

      fireEvent.change(below, { target: { value: end } });

      expect(apply.disabled).toBe(true);
      expect(screen.getByRole("alert").textContent).toBe(
        "From must be less than Below.",
      );

      fireEvent.submit(from);

      expect(onApply).not.toHaveBeenCalled();
    },
  );
});
