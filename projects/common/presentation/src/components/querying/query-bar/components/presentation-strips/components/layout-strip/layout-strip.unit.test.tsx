import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { LayoutStrip } from "./layout-strip";

import type { QueryState } from "../../../../../query-link/components/query-language/query-language.types";
import type {
  QueryCatalog,
  QueryCatalogOption,
} from "../../../../query-bar.types";

const QUERY: QueryState = { display: [], layout: "cards" };
const FLAT: readonly QueryCatalogOption[] = [
  { name: "Table", slug: "table" },
  { name: "Cards", slug: "cards" },
];
const NESTED: readonly QueryCatalogOption[] = [
  {
    children: [{ name: "Month", slug: "month" }],
    folder: true,
    name: "Calendar",
    slug: "calendar",
  },
  { children: FLAT, folder: true, name: "Database", slug: "database" },
];

/** How many columns the open menu draws. */
function countColumns(): number {
  return document.querySelectorAll('[data-slot="menu-column"]').length;
}

/** Renders the strip over some layouts, and opens a button of it. */
async function open(
  layouts: readonly QueryCatalogOption[],
  button: string,
): Promise<(next: QueryState) => void> {
  const onChange = vi.fn<(next: QueryState) => void>();
  const catalog: QueryCatalog = {
    attributes: [],
    displays: [],
    layouts,
    views: [],
  };

  render(
    <LayoutStrip
      catalog={catalog}
      onChange={onChange}
      value={QUERY}
    />,
  );
  fireEvent.click(screen.getByRole("button", { name: button }));
  await screen.findByRole("tree");

  return onChange;
}

describe(LayoutStrip, () => {
  it.each(["Layout", "Cards"])(
    "drills down nested layouts in columns from %s, and closes on a pick",
    async (button) => {
      const onChange = await open(NESTED, button);

      expect(countColumns()).toBe(2);

      fireEvent.click(screen.getByRole("treeitem", { name: /^Calendar/u }));
      fireEvent.click(screen.getByRole("treeitem", { name: /^Month/u }));

      expect(onChange).toHaveBeenCalledExactlyOnceWith({
        ...QUERY,
        layout: "month",
      });
      expect(screen.queryByRole("tree")).toBeNull();
    },
  );

  it("lists layouts that nest nothing without columns", async () => {
    await open(FLAT, "Layout");

    expect(countColumns()).toBe(0);
    expect(screen.getAllByRole("treeitem")).toHaveLength(2);
  });
});
