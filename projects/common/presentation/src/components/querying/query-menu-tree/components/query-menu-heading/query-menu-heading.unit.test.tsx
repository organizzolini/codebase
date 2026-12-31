import { cleanup, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { QueryMenuHeading } from "./query-menu-heading";

describe(QueryMenuHeading, () => {
  beforeEach(() => {
    cleanup();
  });

  it("draws the heading a row starts, with its class name", () => {
    render(
      <QueryMenuHeading
        className="w-full"
        row={{ heading: "Warm" }}
      />,
    );

    const heading = screen.getByTestId("query-menu-heading");

    expect(heading.textContent).toBe("Warm");
    expect(heading.className).toContain("w-full");
  });

  it("indents as the row it heads does in a tree", () => {
    render(
      <QueryMenuHeading
        depth={2}
        row={{ heading: "Warm" }}
      />,
    );

    expect(
      screen.getByTestId("query-menu-heading").style.paddingInlineStart,
    ).toBe("3rem");
  });

  it("draws nothing for a row that starts none", () => {
    render(<QueryMenuHeading row={{}} />);

    expect(screen.queryByTestId("query-menu-heading")).toBeNull();
  });
});
