import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useQueryCatalog } from "../../../../../../../../../query-link/hooks/use-query-catalog/use-query-catalog";
import { useMenuNodes } from "../../../../../../../../../query-menu-nodes/hooks/use-menu-nodes/use-menu-nodes";
import { BARE_ATTRIBUTE } from "../../../../../../../../query-bar.constants";
import {
  CATALOG,
  EMPTY_QUERY,
} from "../../../../../../../../query-bar.fixtures";
import { useAttributeIndex } from "../../../../../../../attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index";

import { useSelectMenu } from "./use-select-menu";

import type {
  QueryCatalog,
  QueryState,
} from "../../../../../../../../query-bar.types";

const { toSelectMenu: toSelectMenuWith, toSharedChoices } = renderHook(() =>
  useSelectMenu(),
).result.current;
const { toNodes } = renderHook(() => useMenuNodes()).result.current;
const { findOption } = renderHook(() => useQueryCatalog()).result.current;
const attributeIndex = renderHook(() => useAttributeIndex()).result.current;

const toSelectMenu = (
  options: Omit<
    Parameters<typeof toSelectMenuWith>[0],
    "findOption" | "toNodes"
  >,
  choices: Parameters<typeof toSelectMenuWith>[1],
): ReturnType<typeof toSelectMenuWith> =>
  toSelectMenuWith({ ...options, findOption, toNodes }, choices);

// 🔐 Private Functions

/** The menu as the strip asks for it. */
function menuOf(
  catalog: QueryCatalog,
  selecting?: QueryState["selecting"],
): ReturnType<typeof toSelectMenu> {
  return toSelectMenu(
    { catalog, onChange: () => {}, value: { ...EMPTY_QUERY, selecting } },
    toSharedChoices(catalog, attributeIndex),
  );
}

describe("select-strip.utilities", () => {
  describe("toSelectMenu", () => {
    it("offers the metrics last, and only when there are any", () => {
      const metrics = [{ name: "Mean", slug: "mean" }];
      const labels = (catalog: typeof CATALOG): string[] =>
        menuOf(catalog).items.map(({ label }) => label);

      expect(labels({ ...CATALOG, metrics })).toStrictEqual([
        "Fields",
        "Tags",
        "Metrics",
      ]);
      expect(labels(CATALOG)).toStrictEqual(["Fields", "Tags"]);
    });

    it("lists what is selected heading by heading, unknowns last", () => {
      const selecting = {
        attributes: ["prime", "gone", "digits"],
        metrics: ["mean"],
      };

      expect(menuOf(CATALOG, selecting).values).toStrictEqual([
        "attribute:digits",
        "attribute:prime",
        "attribute:gone",
        "metric:mean",
      ]);
    });

    it("branches by root, listing a lone attribute at the top", () => {
      const toRow = (
        slug: string,
        parent?: string,
      ): QueryCatalog["attributes"][number] => ({
        ...BARE_ATTRIBUTE,
        isSelectable: true,
        name: slug,
        parents: parent === undefined ? [] : [{ order: 1, slug: parent }],
        slug,
      });
      const catalog = {
        ...CATALOG,
        attributes: [
          toRow("stem"),
          { ...toRow("parts"), isSelectable: false },
          toRow("root", "parts"),
          toRow("end", "parts"),
          toRow("gloss"),
        ],
      };

      expect(
        menuOf(catalog).items.map(({ children, label }) => [
          label,
          children?.map((child) => child.label),
        ]),
      ).toStrictEqual([
        ["stem", undefined],
        ["parts", ["root", "end"]],
        ["gloss", undefined],
      ]);
      expect(
        menuOf(catalog, { attributes: ["gloss", "end", "stem"] }).values,
      ).toStrictEqual(["attribute:gloss", "attribute:stem", "attribute:end"]);
    });
  });
});
