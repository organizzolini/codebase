import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { QueryOptionName } from "./query-option-name";

describe(QueryOptionName, () => {
  it("applies its class name", () => {
    render(
      <QueryOptionName
        className="query-option-name"
        name="Planet"
      />,
    );

    expect(screen.getByTestId("query-option-name").className).toBe(
      "query-option-name",
    );
  });

  it("shows the name", () => {
    render(<QueryOptionName name="Planet" />);

    expect(screen.getByText("Planet")).toBeDefined();
  });

  it("truncates a name too long for its row", () => {
    render(<QueryOptionName name="Planet" />);

    expect(screen.getByTestId("query-option-name").className).toContain(
      "truncate",
    );
  });
});
