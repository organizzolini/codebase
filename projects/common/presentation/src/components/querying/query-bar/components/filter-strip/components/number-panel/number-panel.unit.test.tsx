import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { NumberPanel } from "./number-panel";

describe(NumberPanel, () => {
  it("applies its class name", () => {
    render(
      <NumberPanel
        className="numbers"
        onApply={() => {}}
        rule={{ field: "digits", operator: "eq", values: [] }}
      />,
    );

    expect(screen.getByTestId("number-panel").className).toBe("numbers");
  });

  it("applies both ends of a between", () => {
    const onApply = vi.fn<(values: readonly number[]) => void>();

    render(
      <NumberPanel
        onApply={onApply}
        rule={{ field: "digits", operator: "not_between", values: [1, 2] }}
      />,
    );
    fireEvent.change(screen.getByRole("spinbutton", { name: "To" }), {
      target: { value: "3" },
    });
    fireEvent.submit(screen.getByTestId("number-panel"));

    expect(onApply).toHaveBeenCalledWith([1, 3]);
  });
});
