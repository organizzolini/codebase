import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { QueryOptionBox } from "./query-option-box";

describe(QueryOptionBox, () => {
  it("applies its class name", () => {
    render(
      <QueryOptionBox
        checked={false}
        className="query-option-box"
      />,
    );

    expect(
      screen
        .getByTestId("query-option-check")
        .classList.contains("query-option-box"),
    ).toBe(true);
  });

  it.each([
    [false, false, "unchecked", "rounded-sm"],
    [true, false, "checked", "rounded-sm"],
    ["mixed" as const, true, "indeterminate", "rounded-full"],
  ])("draws %j, radio %s, as %s", (checked, radio, state, shape) => {
    render(
      <QueryOptionBox
        checked={checked}
        radio={radio}
      />,
    );

    const mark = screen.getByTestId("query-option-check");

    expect(mark).toHaveProperty("dataset.state", state);
    expect(mark.classList.contains(shape)).toBe(true);
  });
});
