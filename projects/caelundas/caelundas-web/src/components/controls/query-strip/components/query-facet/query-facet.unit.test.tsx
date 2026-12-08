import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { QueryFacet } from "./query-facet";

describe(QueryFacet, () => {
  it("applies its class name", () => {
    render(
      <QueryFacet
        button={{ label: "Planet" }}
        className="query-facet"
      />,
    );

    expect(screen.getByTestId("query-facet").className).toContain(
      "query-facet",
    );
  });

  it("shows its button with no ellipsis by default", () => {
    render(<QueryFacet button={{ label: "Planet" }} />);

    expect(screen.getByRole("button", { name: "Planet" })).toBeDefined();
    expect(screen.queryByTestId("query-facet-ellipsis")).toBeNull();
  });

  it("joins an ellipsis when given one", () => {
    const onRemove = vi.fn();

    render(
      <QueryFacet
        button={{ label: "Planet" }}
        ellipsis={{ label: "Planet", onRemove }}
      />,
    );

    expect(screen.getByTestId("query-facet-ellipsis")).toBeDefined();
  });

  it("opens its menu from the button", async () => {
    render(
      <QueryFacet
        button={{ label: "Planet" }}
        menu={<p>Planet tags</p>}
      />,
    );

    expect(screen.queryByText("Planet tags")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Planet" }));

    await expect(screen.findByText("Planet tags")).resolves.toBeDefined();
  });

  it("passes its direction to the button", () => {
    render(<QueryFacet button={{ direction: "ASC", label: "Name" }} />);

    expect(
      screen.getByRole("button", { name: "Sorted by Name, ascending" }),
    ).toBeDefined();
  });

  it("is a strip item, so useStripLines can mark where it opens a line", () => {
    render(<QueryFacet button={{ label: "Planet" }} />);

    expect(
      Object.hasOwn(screen.getByTestId("query-facet").dataset, "stripItem"),
    ).toBe(true);
  });
});
