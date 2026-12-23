import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { CATALOG } from "../../../../../testing/numbers-catalog";

import { NumbersQueryBar } from "./numbers-query-bar";

import type { NumbersState } from "../../numbers-page.types";

const VALUE: NumbersState = {
  display: [],
  layout: "list",
  selecting: { fields: ["digit-sum"], tags: ["prime"] },
};

describe(NumbersQueryBar, () => {
  it("applies its class name", () => {
    render(
      <NumbersQueryBar
        catalog={CATALOG}
        className="numbers-query-bar"
        onChange={vi.fn<(next: NumbersState) => void>()}
        value={VALUE}
      />,
    );

    expect(screen.getByTestId("numbers-query-bar").className).toBe(
      "numbers-query-bar",
    );
  });

  it("draws one list, and writes a strip's change back as three", async () => {
    const onChange = vi.fn<(next: NumbersState) => void>();

    render(
      <NumbersQueryBar
        catalog={CATALOG}
        onChange={onChange}
        value={VALUE}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Prime options" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Remove" }));

    expect(onChange).toHaveBeenLastCalledWith({
      ...VALUE,
      selecting: { fields: ["digit-sum"], tags: [] },
    });
  });
});
