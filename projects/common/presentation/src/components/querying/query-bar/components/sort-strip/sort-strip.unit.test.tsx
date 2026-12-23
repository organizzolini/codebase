import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { EMPTY_QUERY } from "../../query-bar.fixtures";

import { SortStrip } from "./sort-strip";

import type { QueryCatalog, QueryState } from "../../query-bar.types";

// 🔐 Private Constants

/** A sort with a branch open at first, its row titled. */
const CATALOG: QueryCatalog = {
  displays: [],
  fields: [],
  groups: [],
  layouts: [],
  sorts: [
    {
      children: [{ name: "Mars", slug: "mars", title: "Body › Mars" }],
      defaultOpen: true,
      name: "Order",
      slug: "order",
    },
    {
      category: { name: "Metrics", note: "What each group measures." },
      name: "Count",
      slug: "count",
    },
  ],
  tags: [],
  views: [],
};

// 🔐 Private Functions

/** Renders the strip sorted by one field, returning what it hands over. */
function renderStrip(
  field: string,
  properties: Readonly<{
    bulkFacets?: boolean;
    menus?: { placeholder: string };
  }> = {},
): (next: QueryState) => void {
  const onChange = vi.fn<(next: QueryState) => void>();

  render(
    <SortStrip
      {...properties}
      catalog={CATALOG}
      onChange={onChange}
      value={{
        ...EMPTY_QUERY,
        sorting: { levels: [{ field, order: "ASCENDING" }] },
      }}
    />,
  );

  return onChange;
}

describe(SortStrip, () => {
  it("opens a branch marked open, and shows a category's note", async () => {
    renderStrip("count");
    fireEvent.click(screen.getByRole("button", { name: "Sort" }));

    await expect(
      screen.findByRole("treeitem", { name: /^Mars/u }),
    ).resolves.toBeDefined();
    expect(screen.getByText("What each group measures.")).toBeDefined();
  });

  it("words the search of its menus", async () => {
    renderStrip("count", { menus: { placeholder: "Sort by..." } });
    fireEvent.click(screen.getByRole("button", { name: "Sort" }));

    await expect(
      screen.findByPlaceholderText("Sort by..."),
    ).resolves.toBeDefined();

    fireEvent.click(
      screen.getByRole("button", { name: "Sorted by Count, ascending" }),
    );

    await expect(
      screen.findByPlaceholderText("Sort by..."),
    ).resolves.toBeDefined();
  });

  it("titles a facet with the option's full text, still naming its order", () => {
    renderStrip("mars");
    const facet = screen.getByRole("button", {
      name: "Sorted by Mars, ascending",
    });

    expect(facet.title).toBe("Body › Mars");
  });

  it("titles a facet by its order where the option has no full text", () => {
    renderStrip("count");

    expect(
      screen.getByRole("button", { name: "Sorted by Count, ascending" }).title,
    ).toBe("Sorted by Count, ascending");
  });

  it("gives a facet's menu no bulk picks unless asked", async () => {
    renderStrip("count");
    fireEvent.click(
      screen.getByRole("button", { name: "Sorted by Count, ascending" }),
    );
    const menu = await screen.findByRole("tree");

    expect(within(menu).queryByRole("button", { name: /Order/u })).toBeNull();
  });

  it("adds a branch's children from a facet's menu when asked", async () => {
    const onChange = renderStrip("count", { bulkFacets: true });

    fireEvent.click(
      screen.getByRole("button", { name: "Sorted by Count, ascending" }),
    );
    const menu = await screen.findByRole("tree");
    fireEvent.click(within(menu).getByRole("button", { name: /Order/u }));
    fireEvent.click(
      await screen.findByRole("menuitemcheckbox", { name: /by children/u }),
    );

    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        sorting: {
          levels: [
            { field: "count", order: "ASCENDING" },
            { field: "mars", order: "ASCENDING" },
          ],
        },
      }),
    );
  });
});
