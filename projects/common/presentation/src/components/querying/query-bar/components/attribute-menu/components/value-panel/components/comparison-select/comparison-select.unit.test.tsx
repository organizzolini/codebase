import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ComparisonSelect } from "./comparison-select";

describe(ComparisonSelect, () => {
  it("tells which comparison is picked", () => {
    const onPick = vi.fn<(value: string) => void>();
    render(
      <ComparisonSelect
        className="comparison-select"
        comparisons={[
          {
            condition: { operator: "IS" },
            isRanged: false,
            label: "is",
            value: "IS",
          },
          {
            condition: { negated: true, operator: "IS" },
            isRanged: false,
            label: "is not",
            value: "NOT_IS",
          },
        ]}
        onPick={onPick}
        value="IS"
      />,
    );
    const select = screen.getByRole("combobox", { name: "Comparison" });

    fireEvent.change(select, { target: { value: "NOT_IS" } });

    expect(onPick).toHaveBeenCalledExactlyOnceWith("NOT_IS");
    expect(select.className).toBe("comparison-select");
  });
});
