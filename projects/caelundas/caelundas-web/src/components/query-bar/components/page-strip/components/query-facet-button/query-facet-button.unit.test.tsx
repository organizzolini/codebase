import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { QueryFacetButton } from "./query-facet-button";

describe(QueryFacetButton, () => {
  it("applies its class name", () => {
    render(
      <QueryFacetButton
        className="query-facet-button"
        label="Planet"
      />,
    );

    expect(screen.getByTestId("query-facet-button").className).toContain(
      "query-facet-button",
    );
  });

  it("shows its label, icon and tooltip", () => {
    render(
      <QueryFacetButton
        icon={<svg data-testid="icon" />}
        label="Planet"
        title="Body / Planet"
      />,
    );

    const button = screen.getByRole("button", { name: "Planet" });

    expect(button.getAttribute("title")).toBe("Body / Planet");
    expect(screen.getByTestId("icon")).toBeDefined();
  });

  it("draws the swatch only when given a color", () => {
    const { rerender } = render(<QueryFacetButton label="Planet" />);

    expect(screen.queryByTestId("query-facet-button-swatch")).toBeNull();

    rerender(
      <QueryFacetButton
        label="Planet"
        swatch="#ff0000"
      />,
    );

    expect(screen.getByTestId("query-facet-button-swatch")).toBeDefined();
  });

  it("names its direction in its label", () => {
    render(
      <QueryFacetButton
        direction="DESC"
        label="Name"
      />,
    );

    expect(
      screen.getByRole("button", { name: "Sorted by Name, descending" }),
    ).toBeDefined();
  });

  it("is named by its label when it has no direction", () => {
    render(<QueryFacetButton label="Name" />);

    expect(screen.getByRole("button", { name: "Name" })).toBeDefined();
  });
});
