import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { QueryFacetOptionsMenu } from "./query-facet-options-menu";

describe(QueryFacetOptionsMenu, () => {
  it("applies its class name", () => {
    render(
      <QueryFacetOptionsMenu
        className="query-facet-options-menu"
        label="Parity"
        options={{}}
      />,
    );

    expect(screen.getByTestId("query-facet-options-menu").className).toBe(
      "query-facet-options-menu",
    );
  });

  it("opens a menu named for its facet, calling what is chosen", async () => {
    const onRemove = vi.fn<() => void>();

    render(
      <QueryFacetOptionsMenu
        label="Parity"
        options={{ onRemove }}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Parity options" }));
    fireEvent.click(await screen.findByRole("menuitem", { name: "Remove" }));

    expect(onRemove).toHaveBeenCalledTimes(1);
  });
});
