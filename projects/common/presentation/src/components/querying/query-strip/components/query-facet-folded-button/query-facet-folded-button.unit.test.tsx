import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { QueryFacetFoldedButton } from "./query-facet-folded-button";

describe(QueryFacetFoldedButton, () => {
  it("applies its class name", () => {
    render(
      <QueryFacetFoldedButton
        className="query-facet-folded-button"
        names={[]}
        onUnfold={() => {}}
        title="Sort"
      />,
    );

    expect(screen.getByTestId("query-facet-folded-button").className).toBe(
      "query-facet-folded-button",
    );
  });

  it("counts the folded facets, names them and unfolds", () => {
    const onUnfold = vi.fn<() => void>();

    render(
      <QueryFacetFoldedButton
        names={["Digits", "Parity"]}
        onUnfold={onUnfold}
        title="Sort"
      />,
    );
    const button = screen.getByRole("button", {
      name: "2 facets, unfold Sort",
    });

    fireEvent.click(button);

    expect(button.title).toBe("Digits, Parity");
    expect(onUnfold).toHaveBeenCalledTimes(1);
  });
});
