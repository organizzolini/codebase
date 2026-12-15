import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { QueryFacetSegment } from "./query-facet-segment";

describe(QueryFacetSegment, () => {
  it("draws a plain button without a menu", () => {
    render(<QueryFacetSegment button={{ label: "Mars" }} />);

    expect(screen.getByRole("button", { name: "Mars" })).toBeDefined();
  });

  it("opens its menu from the button", async () => {
    render(
      <QueryFacetSegment
        button={{ label: "Mars" }}
        menu={<p>Values</p>}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Mars" }));

    await expect(screen.findByText("Values")).resolves.toBeDefined();
  });
});
