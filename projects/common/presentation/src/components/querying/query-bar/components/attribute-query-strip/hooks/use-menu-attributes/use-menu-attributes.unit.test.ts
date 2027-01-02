import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useQuerySlices } from "../../../../../query-link/hooks/use-query-slices/use-query-slices";
import { SAMPLE_ATTRIBUTES } from "../../../attribute-menu/attribute-menu.fixtures";
import { useAttributeStrip } from "../use-attribute-strip/use-attribute-strip";

import { useMenuAttributes } from "./use-menu-attributes";

import type { QueryState } from "../../../../../query-link/components/query-language/query-language.types";
import type { QueryCatalog } from "../../../../query-bar.types";

const { toDrawing: toDrawingWith } = renderHook(() => useAttributeStrip())
  .result.current;
const { toMenuAttributes } = renderHook(() => useMenuAttributes()).result
  .current;
const { canScore } = renderHook(() => useQuerySlices()).result.current;

const toDrawing = (
  catalog: Parameters<typeof toDrawingWith>[0],
  value: Parameters<typeof toDrawingWith>[1],
): ReturnType<typeof toDrawingWith> => toDrawingWith(catalog, value, canScore);

const CATALOG: QueryCatalog = {
  attributes: SAMPLE_ATTRIBUTES,
  displays: [],
  layouts: [],
  views: [],
};
const EMPTY: QueryState = { display: [], layout: "table" };

describe("attribute-query-strip utilities", () => {
  describe(toMenuAttributes, () => {
    it("lists a sort of an attribute's slug once, and relevance only when scored", () => {
      const catalog = {
        ...CATALOG,
        sorts: [
          { name: "Color", slug: "color" },
          { name: "Best", slug: "relevance" },
        ],
      };
      const slugs = toMenuAttributes(catalog, toDrawing(catalog, EMPTY)).map(
        (attribute) => attribute.slug,
      );

      expect(slugs.filter((slug) => slug === "color")).toHaveLength(1);
      expect(slugs).not.toContain("relevance");
      expect(slugs).not.toContain("sorting-results");
    });
  });

  describe("reversing the standing default", () => {
    const catalog = {
      ...CATALOG,
      defaultSort: { field: "place", order: "ASCENDING" as const },
      exclusiveSorts: [["place", "label"]],
    };
    const value: QueryState = {
      ...EMPTY,
      sorting: { facets: [{ field: "look", order: "ASCENDING" }] },
    };

    it("is refused past the attributes a sort may reach", () => {
      const reach = (sortingAttributes: number): unknown => {
        const capped = {
          ...catalog,
          limits: { sortingAttributes, sortingFacets: 4 },
        };

        return toMenuAttributes(capped, toDrawing(capped, value)).find(
          (attribute) => attribute.slug === "place",
        )?.standing;
      };

      expect(reach(4)).toStrictEqual({ canReverse: false });
      expect(reach(5)).toStrictEqual({ canReverse: true });
    });

    it("counts an attribute sorted twice once", () => {
      const capped = {
        ...catalog,
        limits: { sortingAttributes: 5, sortingFacets: 4 },
      };
      const twice: QueryState = {
        ...EMPTY,
        sorting: {
          facets: [
            { field: "look", order: "ASCENDING" },
            { field: "color", order: "ASCENDING" },
          ],
        },
      };

      expect(
        toMenuAttributes(capped, toDrawing(capped, twice)).find(
          (attribute) => attribute.slug === "place",
        )?.standing,
      ).toStrictEqual({ canReverse: true });
    });
  });
});
