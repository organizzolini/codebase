import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useQueryCatalog } from "../../../../../query-link/hooks/use-query-catalog/use-query-catalog";
import { SAMPLE_ATTRIBUTES } from "../../../attribute-menu/attribute-menu.fixtures";

import { useSheetEntries } from "./use-sheet-entries";

import type { QueryState } from "../../../../../query-link/components/query-language/query-language.types";
import type { QueryCatalog } from "../../../../query-bar.types";
import type { ReactNode } from "react";

const {
  toCloseLabel,
  toSheetEntries: toSheetEntriesWith,
  toStrips,
} = renderHook(() => useSheetEntries()).result.current;
const { nameOf } = renderHook(() => useQueryCatalog()).result.current;

const toSheetEntries = (
  listed: Omit<Parameters<typeof toSheetEntriesWith>[0], "nameOf">,
  render: Parameters<typeof toSheetEntriesWith>[1],
): ReturnType<typeof toSheetEntriesWith> =>
  toSheetEntriesWith({ ...listed, nameOf }, render);

const EMPTY: QueryState = { display: [], layout: "table" };
const NOTHING: QueryCatalog = {
  attributes: SAMPLE_ATTRIBUTES,
  displays: [],
  layouts: [],
  views: [],
};

const draw = (): null => null;

/** Each listed strip and its setting. */
function listed(
  catalog: QueryCatalog,
  value: QueryState,
  view = "custom",
): [string, unknown][] {
  return toSheetEntries({ catalog, value, view }, draw).map(
    (entry): [string, unknown] => [entry.label, entry.value],
  );
}

describe("arrangement-sheet utilities", () => {
  describe(toCloseLabel, () => {
    it.each([
      ["Show 1,234 results", 1234],
      ["Show 1 result", 1],
      ["Show 0 results", 0],
      ["Show results", undefined],
    ])("says %s", (label, total) => {
      expect(toCloseLabel(total)).toBe(label);
    });
  });

  describe("toSheetEntries", () => {
    it("draws each entry by its strip's name", () => {
      const entries = toSheetEntries(
        {
          catalog: NOTHING,
          value: EMPTY,
          view: "custom",
        },
        (setting): string => setting,
      );

      expect(entries.map((entry): ReactNode => entry.render())).toStrictEqual([
        "page",
      ]);
    });

    it("leaves out what the catalog does not offer", () => {
      expect(listed(NOTHING, EMPTY)).toStrictEqual([["Page", "Page 1"]]);
    });

    it("says each offered strip's setting", () => {
      const catalog: QueryCatalog = {
        ...NOTHING,
        displays: [
          { name: "Icons", slug: "icons" },
          { name: "Stars", slug: "stars" },
        ],
        layouts: [{ name: "Cards", slug: "cards" }],
        views: [{ name: "Recent", slug: "recent" }],
      };
      const value: QueryState = {
        display: ["stars", "icons"],
        layout: "cards",
        pagination: { page: 1200, size: 50 },
      };

      expect(listed(catalog, value, "recent")).toStrictEqual([
        ["Layout", "Cards"],
        ["Settings", "Icons, Stars"],
        ["View", "Recent"],
        ["Page", "Page 1,200"],
      ]);
      expect(listed(catalog, { ...EMPTY, layout: "cards" })).toStrictEqual([
        ["Layout", "Cards"],
        ["Settings", "None"],
        ["View", "Custom"],
        ["Page", "Page 1"],
      ]);
    });
  });
  describe("toStrips", () => {
    it("draws every attribute strip but those the page hides", () => {
      expect(toStrips([])).toStrictEqual(["select", "group", "sort", "filter"]);
      expect(toStrips(["group", "page"])).toStrictEqual([
        "select",
        "sort",
        "filter",
      ]);
    });
  });
});
