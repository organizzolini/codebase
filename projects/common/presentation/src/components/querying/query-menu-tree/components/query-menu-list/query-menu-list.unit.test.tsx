import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { QueryMenuList } from "./query-menu-list";

import type { QueryOptionTree } from "../../query-menu-tree.types";

// 🔐 Private Constants

const TREE: QueryOptionTree = {
  active: undefined,
  isBlocked: () => false,
  multiple: true,
  onCheck: () => {},
  onFocus: () => {},
  onKeyDown: () => {},
  onPress: () => {},
  picked: [],
};

describe(QueryMenuList, () => {
  it("applies its class name", () => {
    render(
      <QueryMenuList
        className="query-menu-list"
        rows={[]}
        tree={TREE}
      />,
    );

    expect(screen.getByTestId("query-menu-list").className).toBe(
      "query-menu-list",
    );
    expect(screen.getByRole("tree").textContent).toBe("No results");
  });

  it("keeps its live region mounted, and changes only what it says", () => {
    const { rerender } = render(
      <QueryMenuList
        rows={[]}
        tree={TREE}
      />,
    );
    const region = screen.getByRole("status");

    expect(region.textContent).toBe("");

    rerender(
      <QueryMenuList
        reason="Full."
        rows={[]}
        tree={TREE}
      />,
    );

    expect(screen.getByRole("status")).toBe(region);
    expect(region.textContent).toBe("Full.");
  });

  it("says why rows cannot be picked, outside the tree", () => {
    render(
      <QueryMenuList
        reason="Full."
        rows={[]}
        status="Loading…"
        tree={TREE}
      />,
    );

    expect(screen.getByRole("status").textContent).toBe("Full.");
    expect(screen.getByRole("tree").textContent).toBe("Loading…");
  });
});
