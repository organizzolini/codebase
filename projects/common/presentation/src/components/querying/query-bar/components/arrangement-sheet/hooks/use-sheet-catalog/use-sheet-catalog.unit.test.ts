import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { SAMPLE_ATTRIBUTES } from "../../../attribute-menu/attribute-menu.fixtures";

import { useSheetCatalog } from "./use-sheet-catalog";

import type { QueryState } from "../../../../../query-link/components/query-language/query-language.types";
import type { QueryCatalog } from "../../../../query-bar.types";
import type { UseSheetCatalogResult } from "./use-sheet-catalog.types";

const SHARED = {
  attributes: SAMPLE_ATTRIBUTES,
  displays: [],
  layouts: [],
  views: [],
};

/** What the hook gives a catalog, at a screen's width. */
function at(
  width: number,
  catalog: QueryCatalog,
  display: readonly string[] = [],
): UseSheetCatalogResult {
  vi.stubGlobal("innerWidth", width);
  const value: QueryState = { display, layout: "table" };

  return renderHook(() => useSheetCatalog({ catalog, value })).result.current;
}

describe(useSheetCatalog, () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("offers Compact on a desktop, and draws the sheet once picked", () => {
    expect(at(1200, SHARED).sheet).toBeUndefined();
    expect(at(1200, SHARED).offered.displays).toHaveLength(1);
    expect(at(1200, SHARED, ["compact"]).sheet?.isPhone).toBe(false);
  });

  it("draws a phone's bar, where Compact is not offered", () => {
    expect(at(390, SHARED).sheet?.isPhone).toBe(true);
    expect(at(390, SHARED).offered.displays).toStrictEqual([]);
  });

  it("does not offer a phone the grid, in whichever branch it is", () => {
    const grid = { name: "Grid", slug: "grid" };
    const list = { name: "List", slug: "list" };
    const branch = { folder: true, name: "Database", slug: "database" };
    const layouts = [grid, { ...branch, children: [grid, list] }];

    expect(at(1200, { ...SHARED, layouts }).offered.layouts).toBe(layouts);
    expect(at(390, { ...SHARED, layouts }).offered.layouts).toStrictEqual([
      { ...branch, children: [list] },
    ]);
  });
});
