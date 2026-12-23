import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { EMPTY_QUERY, TREE_CATALOG } from "../../query-bar.fixtures";

import { SortStrip } from "./sort-strip";

import type { QueryState } from "../../query-bar.types";

// 🔐 Private Functions

/** A row of a tree or of a branch, by the start of its name. */
function row(scope: HTMLElement, name: RegExp): HTMLElement {
  return within(scope).getByRole("treeitem", { name });
}

describe("sort strip", () => {
  beforeEach(cleanup);

  it("nests attributes, sorting by one under two parents once", async () => {
    const change = vi.fn<(next: QueryState) => void>();

    render(
      <SortStrip
        catalog={TREE_CATALOG}
        onChange={change}
        value={EMPTY_QUERY}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Sort" }));

    const tree = await screen.findByRole("tree");
    const size = row(tree, /^Size/);
    const shape = row(tree, /^Shape/);

    expect(size.getAttribute("aria-checked")).toBeNull();

    fireEvent.click(size);
    fireEvent.click(shape);

    expect(row(size, /^Parity/).getAttribute("aria-expanded")).toBe("false");

    fireEvent.click(row(shape, /^Square/));

    expect(change).toHaveBeenCalledWith({
      ...EMPTY_QUERY,
      sorting: { levels: [{ field: "square", order: "ASCENDING" }] },
    });
  });
});
