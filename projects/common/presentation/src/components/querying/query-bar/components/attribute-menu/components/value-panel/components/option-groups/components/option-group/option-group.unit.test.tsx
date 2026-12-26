import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { OptionGroup } from "./option-group";

describe(OptionGroup, () => {
  it("counts its picks over its rows, and asks to be shut", () => {
    const onToggle = vi.fn<() => void>();
    render(
      <OptionGroup
        className="option-group"
        group={{
          field: "shade",
          name: "Shade",
          options: [{ name: "Dark", slug: "dark" }],
        }}
        onChange={vi.fn<() => void>()}
        onToggle={onToggle}
        query={{
          display: [],
          filtering: {
            rules: [{ field: "shade", operator: "IS", values: ["dark"] }],
          },
          layout: "table",
        }}
        isOpen
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /^Shade/u }));

    expect(onToggle).toHaveBeenCalledExactlyOnceWith();
    expect(screen.getByTestId("option-group").className).toBe("option-group");
    expect(screen.getByRole("button").textContent).toBe("Shade1 picked");
  });
});
