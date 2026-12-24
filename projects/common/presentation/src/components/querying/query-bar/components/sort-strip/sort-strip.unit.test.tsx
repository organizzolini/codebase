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

import type { QueryCatalog, QueryState } from "../../query-bar.types";

// 🔐 Private Constants

/** A sort with a branch open at first, its row titled. */
const MENU_CATALOG: QueryCatalog = {
  attributes: [],
  displays: [],
  layouts: [],
  sorts: [
    {
      children: [{ name: "Mars", slug: "mars", title: "Body › Mars" }],
      defaultOpen: true,
      name: "Order",
      slug: "order",
    },
    {
      category: "Metrics",
      name: "Count",
      note: "What each group measures.",
      slug: "count",
    },
  ],
  views: [],
};

// 🔐 Private Functions

/** Renders the strip sorted by one field, returning what it hands over. */
function renderStrip(
  field: string,
  properties: Readonly<{
    bulkFacets?: boolean;
    menus?: { placeholder: string };
    other?: string;
  }> = {},
): (next: QueryState) => void {
  const onChange = vi.fn<(next: QueryState) => void>();
  const { other, ...rest } = properties;
  const fields = other === undefined ? [field] : [field, other];

  render(
    <SortStrip
      {...rest}
      catalog={MENU_CATALOG}
      onChange={onChange}
      value={{
        ...EMPTY_QUERY,
        sorting: {
          levels: fields.map((entry) => ({ field: entry, order: "ASCENDING" })),
        },
      }}
    />,
  );

  return onChange;
}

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

  describe("sort menus and facets", () => {
    beforeEach(cleanup);

    it("opens a branch marked open, and shows a row's note", async () => {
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
        screen.getByRole("button", { name: "Sorted by Count, ascending" })
          .title,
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

    it("drops the field's own level when a facet is pointed at it", async () => {
      const onChange = renderStrip("count", {
        bulkFacets: true,
        other: "mars",
      });

      fireEvent.click(
        screen.getByRole("button", { name: "Sorted by Count, ascending" }),
      );
      fireEvent.click(await screen.findByRole("treeitem", { name: /^Mars/u }));

      expect(onChange).toHaveBeenLastCalledWith(
        expect.objectContaining({
          sorting: { levels: [{ field: "mars", order: "ASCENDING" }] },
        }),
      );
    });
  });
});
