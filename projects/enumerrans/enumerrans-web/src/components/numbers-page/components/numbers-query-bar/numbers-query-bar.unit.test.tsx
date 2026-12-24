import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { CATALOG } from "../../../../../testing/numbers-catalog";

import { NumbersQueryBar } from "./numbers-query-bar";

import type { QueryState } from "@codebase/presentation";

const VALUE: QueryState = {
  display: [],
  layout: "table",
  selecting: { attributes: ["weird"] },
};

describe(NumbersQueryBar, () => {
  it("applies its class name", () => {
    render(
      <NumbersQueryBar
        catalog={CATALOG}
        className="numbers-query-bar"
        onChange={() => {}}
        value={VALUE}
      />,
    );

    expect(screen.getByTestId("numbers-query-bar").className).toBe(
      "numbers-query-bar",
    );
  });

  it("names a selected tag the Select menu does not list", () => {
    render(
      <NumbersQueryBar
        catalog={CATALOG}
        onChange={() => {}}
        value={VALUE}
      />,
    );

    expect(screen.getByRole("button", { name: "Weird" })).toBeDefined();
  });
});
