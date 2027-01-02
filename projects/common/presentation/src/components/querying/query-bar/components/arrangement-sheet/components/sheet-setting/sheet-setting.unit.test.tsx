import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { SheetSetting } from "./sheet-setting";

import type { QueryState } from "../../../../../query-link/components/query-language/query-language.types";
import type { QueryCatalog } from "../../../../query-bar.types";

const CATALOG: QueryCatalog = {
  attributes: [],
  displays: [],
  layouts: [
    { name: "Table", slug: "table" },
    { name: "Cards", slug: "cards" },
  ],
  views: [],
};
const QUERY: QueryState = { display: [], layout: "table" };

describe(SheetSetting, () => {
  beforeEach(() => {
    cleanup();
  });

  it("draws a strip's menu in place of the strip", () => {
    const onChange = vi.fn<(next: QueryState) => void>();
    render(
      <SheetSetting
        catalog={CATALOG}
        onChange={onChange}
        setting="layout"
        value={QUERY}
      />,
    );

    expect(screen.queryByTestId("query-strip")).toBeNull();

    fireEvent.click(screen.getByRole("treeitem", { name: /^Cards/ }));

    expect(onChange).toHaveBeenCalledExactlyOnceWith({
      ...QUERY,
      layout: "cards",
    });
  });

  it("leaves the scrolling of a menu to the sheet", () => {
    render(
      <SheetSetting
        catalog={CATALOG}
        onChange={vi.fn<() => void>()}
        setting="layout"
        value={QUERY}
      />,
    );

    expect(screen.getByRole("tree").className).toBe("p-1");
  });

  it("draws nested layouts as a tree, as a sheet has no room for columns", () => {
    render(
      <SheetSetting
        catalog={{
          ...CATALOG,
          layouts: [
            {
              children: CATALOG.layouts,
              defaultOpen: true,
              folder: true,
              name: "Database",
              slug: "database",
            },
          ],
        }}
        onChange={vi.fn<() => void>()}
        setting="layout"
        value={QUERY}
      />,
    );

    const branch = screen.getByRole("treeitem", { name: /^Database/ });

    expect(branch.querySelectorAll('[role="treeitem"]')).toHaveLength(2);
  });

  it("draws the pager for the page, with its class name", () => {
    render(
      <SheetSetting
        catalog={CATALOG}
        className="sheet-setting"
        onChange={vi.fn<() => void>()}
        setting="page"
        value={QUERY}
      />,
    );

    expect(screen.getByTestId("sheet-setting").className).toBe("sheet-setting");
    expect(screen.getByTestId("query-pager")).toBeDefined();
  });
});
