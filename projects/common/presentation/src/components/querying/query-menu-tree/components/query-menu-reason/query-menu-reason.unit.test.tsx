import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { QueryMenuReason } from "./query-menu-reason";

describe(QueryMenuReason, () => {
  it("applies its class name to what it says", () => {
    render(
      <QueryMenuReason
        className="query-menu-reason"
        reason="Full."
      />,
    );

    expect(screen.getByRole("status").className).toBe("query-menu-reason");
  });

  it("keeps its live region mounted, and changes only what it says", () => {
    const { rerender } = render(<QueryMenuReason reason="" />);
    const region = screen.getByRole("status");

    expect(region.textContent).toBe("");

    rerender(<QueryMenuReason reason="Full." />);

    expect(screen.getByRole("status")).toBe(region);
    expect(region.textContent).toBe("Full.");
  });
});
