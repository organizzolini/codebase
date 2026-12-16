import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { QueryFacetEllipsis } from "./query-facet-ellipsis";

describe(QueryFacetEllipsis, () => {
  it("applies its class name", () => {
    render(
      <QueryFacetEllipsis
        className="query-facet-ellipsis"
        label="Planet"
      />,
    );

    expect(screen.getByTestId("query-facet-ellipsis").className).toBe(
      "query-facet-ellipsis",
    );
  });

  it("names its button for the facet", () => {
    render(<QueryFacetEllipsis label="Planet" />);

    expect(
      screen.getByRole("button", { name: "Planet options" }),
    ).toBeDefined();
  });

  it("opens a menu of the facet's options", async () => {
    render(
      <QueryFacetEllipsis
        label="Planet"
        onRemove={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Planet options" }));

    await expect(screen.findByText("Remove")).resolves.toBeDefined();
    expect(screen.getByText("Move left")).toBeDefined();
  });

  it("runs the handler of the option pressed", async () => {
    const onRemove = vi.fn();

    render(
      <QueryFacetEllipsis
        label="Planet"
        onRemove={onRemove}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Planet options" }));
    fireEvent.click(await screen.findByText("Remove"));

    expect(onRemove).toHaveBeenCalledExactlyOnceWith();
  });

  it("disables an option with no handler", async () => {
    render(<QueryFacetEllipsis label="Planet" />);
    fireEvent.click(screen.getByRole("button", { name: "Planet options" }));

    const label = await screen.findByText("Remove");
    const remove = label.closest("[role=menuitem]");

    expect(remove?.getAttribute("aria-disabled")).toBe("true");
  });
});
