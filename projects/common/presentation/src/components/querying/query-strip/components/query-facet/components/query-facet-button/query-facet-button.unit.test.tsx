import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { QueryFacetButton } from "./query-facet-button";

describe(QueryFacetButton, () => {
  it("applies its class name", () => {
    render(
      <QueryFacetButton
        className="query-facet-button"
        label="Parity"
      />,
    );

    expect(screen.getByTestId("query-facet-button").className).toBe(
      "query-facet-button",
    );
  });

  it("draws its icon before its label, shrinking to the strip", () => {
    render(
      <QueryFacetButton
        icon={<svg data-testid="icon" />}
        label="Parity"
        title="Numbers / Parity"
      />,
    );
    const button = screen.getByRole("button", { name: "Numbers / Parity" });

    expect(button.firstElementChild).toBe(screen.getByTestId("icon"));
    expect(button.textContent).toBe("Parity");
    expect(button.title).toBe("Numbers / Parity");
    expect(button.className).toContain("min-w-0");
  });

  it("draws only its icon when icon-only, named by its label", () => {
    const onClick = vi.fn<() => void>();

    render(
      <QueryFacetButton
        icon={<svg data-testid="icon" />}
        label="Clear"
        onClick={onClick}
        title="Clear the choice"
        iconOnly
      />,
    );
    const button = screen.getByRole("button", { name: "Clear" });

    fireEvent.click(button);

    expect(button.textContent).toBe("");
    expect(button.title).toBe("Clear the choice");
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("keeps a sort's name on an icon-only button", () => {
    render(
      <QueryFacetButton
        arrow={<svg />}
        label="Parity"
        title="Sorted by Parity, ascending"
        iconOnly
      />,
    );

    expect(
      screen.getByRole("button", { name: "Sorted by Parity, ascending" }),
    ).toBeDefined();
  });
});
