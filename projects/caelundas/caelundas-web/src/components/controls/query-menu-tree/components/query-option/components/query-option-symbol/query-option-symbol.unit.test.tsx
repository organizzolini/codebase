import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { QueryOptionSymbol } from "./query-option-symbol";

describe(QueryOptionSymbol, () => {
  it("applies its class name", () => {
    render(
      <QueryOptionSymbol
        className="query-option-symbol"
        symbol="♈"
      />,
    );

    expect(screen.getByTestId("query-option-symbol").className).toBe(
      "query-option-symbol",
    );
  });

  it("shows the symbol it is given", () => {
    render(<QueryOptionSymbol symbol={<svg data-testid="icon" />} />);

    expect(screen.getByTestId("icon")).toBeDefined();
  });

  it("draws nothing without a symbol", () => {
    render(<QueryOptionSymbol />);

    expect(screen.queryByTestId("query-option-symbol")).toBeNull();
  });
});
