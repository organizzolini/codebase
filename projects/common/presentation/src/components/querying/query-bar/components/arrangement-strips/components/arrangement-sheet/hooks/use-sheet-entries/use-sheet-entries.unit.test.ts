import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SAMPLE_ATTRIBUTES } from "../../../../../attribute-menu/attribute-menu.fixtures";

import { useSheetEntries } from "./use-sheet-entries";

import type {
  AttributeCatalog,
  QueryState,
} from "../../../../../../query-bar.types";
import type { ReactNode } from "react";
import { useSelectMenu } from "../../../../../presentation-strips/components/select-strip/hooks/use-select-menu/use-select-menu";

const { toSharedChoices } = renderHook(() => useSelectMenu()).result.current;

const { toCloseLabel, toSheetEntries } = renderHook(() => useSheetEntries())
  .result.current;

const EMPTY: QueryState = { display: [], layout: "table" };
const NOTHING: AttributeCatalog = {
  attributes: SAMPLE_ATTRIBUTES,
  displays: [],
  layouts: [],
  views: [],
};

const draw = (): null => null;

/** Each listed strip and its setting. */
function listed(
  catalog: AttributeCatalog,
  value: QueryState,
  view = "custom",
): [string, unknown][] {
  const choices = toSharedChoices(catalog);

  return toSheetEntries({ catalog, choices, value, view }, draw).map(
    (entry): [string, unknown] => [entry.label, entry.value],
  );
}

describe("arrangement-sheet utilities", () => {
  describe(toCloseLabel, () => {
    it.each<[string | undefined, Partial<QueryState>, number | undefined]>([
      ["Show 1,234 results", {}, 1234],
      ["Show 1 result", {}, 1],
      ["Show 14 groups", { grouping: { levels: ["shape"] } }, 14],
      ["Show 1 group", { grouping: { levels: ["shape"] } }, 1],
      // A view may group by levels only its page knows.
      ["Show results", { viewing: { view: "recent" } }, 14],
      [undefined, {}, undefined],
    ])("says %s", (label, slices, total) => {
      expect(toCloseLabel({ ...EMPTY, ...slices }, total)).toBe(label);
    });
  });

  describe(toSheetEntries, () => {
    it("draws each entry by its strip's name", () => {
      const entries = toSheetEntries(
        {
          catalog: NOTHING,
          choices: undefined,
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

    it("lists Select only where its strip would draw one", () => {
      // A root with attributes is no choice of its own.
      const attributes = SAMPLE_ATTRIBUTES.map((attribute) =>
        attribute.slug === "look"
          ? { ...attribute, isSelectable: true }
          : attribute,
      );

      expect(listed({ ...NOTHING, attributes }, EMPTY)).toStrictEqual([
        ["Page", "Page 1"],
      ]);
    });

    it("says each offered strip's setting", () => {
      const catalog: AttributeCatalog = {
        ...NOTHING,
        displays: [
          { name: "Icons", slug: "icons" },
          { name: "Stars", slug: "stars" },
        ],
        layouts: [{ name: "Cards", slug: "cards" }],
        metrics: [{ name: "Mean", slug: "mean" }],
        views: [{ name: "Recent", slug: "recent" }],
      };
      const value: QueryState = {
        display: ["stars", "icons"],
        layout: "cards",
        pagination: { page: 1200, size: 50 },
        selecting: { attributes: ["shape"], metrics: ["mean"] },
      };

      expect(listed(catalog, value, "recent")).toStrictEqual([
        ["Layout", "Cards"],
        ["Display", "Icons, Stars"],
        ["View", "Recent"],
        ["Select", "2 picked"],
        ["Page", "Page 1,200"],
      ]);
      expect(listed(catalog, { ...EMPTY, layout: "cards" })).toStrictEqual([
        ["Layout", "Cards"],
        ["Display", "None"],
        ["View", "Custom"],
        ["Select", "Default"],
        ["Page", "Page 1"],
      ]);
    });
  });
});
