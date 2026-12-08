import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { QueryFacetFoldedButton } from "./query-facet-folded-button";

describe(QueryFacetFoldedButton, () => {
  it("applies its class name", () => {
    render(
      <QueryFacetFoldedButton
        className="query-facet-folded-button"
        names={["Planet"]}
        onUnfold={vi.fn()}
        title="Group"
      />,
    );

    expect(screen.getByTestId("query-facet-folded-button").className).toContain(
      "query-facet-folded-button",
    );
  });

  it("counts the facets folded away and lists them in its tooltip", () => {
    render(
      <QueryFacetFoldedButton
        names={["Planet", "Sign"]}
        onUnfold={vi.fn()}
        title="Group"
      />,
    );

    const button = screen.getByRole("button", {
      name: "2 Facets, unfold Group",
    });

    expect(button.getAttribute("title")).toBe("Planet, Sign");
  });

  it("is singular for one facet", () => {
    render(
      <QueryFacetFoldedButton
        names={["Planet"]}
        onUnfold={vi.fn()}
        title="Group"
      />,
    );

    expect(screen.getByText("1 Facet")).toBeDefined();
  });

  it("unfolds when pressed", () => {
    const onUnfold = vi.fn();

    render(
      <QueryFacetFoldedButton
        names={["Planet"]}
        onUnfold={onUnfold}
        title="Group"
      />,
    );
    fireEvent.click(screen.getByTestId("query-facet-folded-button"));

    expect(onUnfold).toHaveBeenCalledExactlyOnceWith();
  });
});
