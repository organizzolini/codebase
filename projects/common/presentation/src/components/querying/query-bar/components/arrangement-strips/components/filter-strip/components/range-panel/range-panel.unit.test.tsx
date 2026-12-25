import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { RangePanel } from "./range-panel";

import type { QueryRangeFilter } from "../../../../../../query-bar.types";

// 🔐 Private Functions

/** Renders the panel and returns what Apply calls, with its boxes. */
function renderPanel(bounds: QueryRangeFilter): {
  apply: HTMLButtonElement;
  from: HTMLInputElement;
  onApply: (next: QueryRangeFilter) => void;
  to: HTMLInputElement;
} {
  const onApply = vi.fn<(next: QueryRangeFilter) => void>();

  render(
    <RangePanel
      bounds={bounds}
      onApply={onApply}
    />,
  );

  return {
    apply: screen.getByRole<HTMLButtonElement>("button", { name: "Apply" }),
    from: screen.getByRole<HTMLInputElement>("spinbutton", { name: "From" }),
    onApply,
    to: screen.getByRole<HTMLInputElement>("spinbutton", { name: "To" }),
  };
}

describe(RangePanel, () => {
  it("writes only on Apply", () => {
    const { apply, from, onApply, to } = renderPanel({ start: 4 });

    expect(from.value).toBe("4");
    expect(to.value).toBe("");

    fireEvent.change(to, { target: { value: "9" } });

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

  it("refuses to write while From is above To", () => {
    const { apply, from, onApply, to } = renderPanel({ start: 4 });

    fireEvent.change(to, { target: { value: "3" } });

    expect(apply.disabled).toBe(true);
    expect(screen.getByRole("alert").textContent).toBe(
      "From must be no greater than To.",
    );

    fireEvent.submit(from);

    expect(onApply).not.toHaveBeenCalled();
  });

  it("writes a range of one number, its To being included", () => {
    const { apply, onApply, to } = renderPanel({ start: 4 });

    fireEvent.change(to, { target: { value: "4" } });
    fireEvent.click(apply);

    expect(onApply).toHaveBeenCalledExactlyOnceWith({ end: 4, start: 4 });
  });

  it("turns the bounds inside out when Outside is ticked", () => {
    const { apply, onApply } = renderPanel({ end: 5, start: 3 });

    fireEvent.click(screen.getByRole("checkbox", { name: "Outside" }));
    fireEvent.click(apply);

    expect(onApply).toHaveBeenCalledExactlyOnceWith({
      end: 5,
      outside: true,
      start: 3,
    });
  });

  it("turns an outside range back inside", () => {
    const { apply, onApply } = renderPanel({ outside: true, start: 3 });
    const outside = screen.getByRole("checkbox", { name: "Outside" });

    expect(outside.getAttribute("aria-checked")).toBe("true");

    fireEvent.click(outside);
    fireEvent.click(apply);

    expect(onApply).toHaveBeenCalledExactlyOnceWith({ start: 3 });
  });

  it("writes no Outside without a bound", () => {
    const { apply, onApply } = renderPanel({});

    fireEvent.click(screen.getByRole("checkbox", { name: "Outside" }));
    fireEvent.click(apply);

    expect(onApply).toHaveBeenCalledExactlyOnceWith({});
  });

  it("refuses Outside where there is no room for it", () => {
    render(
      <RangePanel
        bounds={{ start: 3 }}
        onApply={vi.fn<(next: QueryRangeFilter) => void>()}
        toBlocked={(outside) => (outside ? "Full." : undefined)}
      />,
    );
    const apply = screen.getByRole<HTMLButtonElement>("button", {
      name: "Apply",
    });

    expect(apply.disabled).toBe(false);

    fireEvent.click(screen.getByRole("checkbox", { name: "Outside" }));

    expect(apply.disabled).toBe(true);
    expect(screen.getByRole("status").textContent).toBe("Full.");
  });

  it("never blocks clearing both boxes, which removes the range", () => {
    const onApply = vi.fn<(next: QueryRangeFilter) => void>();

    render(
      <RangePanel
        bounds={{ outside: true, start: 4 }}
        onApply={onApply}
        toBlocked={() => "Full."}
      />,
    );
    fireEvent.change(screen.getByRole("spinbutton", { name: "From" }), {
      target: { value: "" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));

    expect(onApply).toHaveBeenCalledExactlyOnceWith({});
  });

  describe("a range with limits", () => {
    it.each([
      ["25", 0],
      ["-1", 0],
      ["1.5", 0],
      ["24", 1],
    ])("writes From %s %i times", (value, times) => {
      const onApply = vi.fn<(next: QueryRangeFilter) => void>();

      render(
        <RangePanel
          bounds={{}}
          limits={{ maximum: 24, minimum: 0, step: 1 }}
          onApply={onApply}
        />,
      );
      fireEvent.change(screen.getByRole("spinbutton", { name: "From" }), {
        target: { value },
      });
      fireEvent.click(screen.getByRole("button", { name: "Apply" }));

      expect(onApply).toHaveBeenCalledTimes(times);
    });
  });
});
