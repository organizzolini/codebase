import { renderHook } from "@testing-library/react";
import { createElement } from "react";
import { describe, expect, expectTypeOf, it } from "vitest";

import { useQueryCatalog } from "../../../../../query-link/hooks/use-query-catalog/use-query-catalog";
import { useQuerySlices } from "../../../../../query-link/hooks/use-query-slices/use-query-slices";
import { BARE_ATTRIBUTE } from "../../../../query-bar.constants";
import { SAMPLE_ATTRIBUTES } from "../../../attribute-menu/attribute-menu.fixtures";
import { useAttributeIndex } from "../../../attribute-menu/components/attribute-index/hooks/use-attribute-index/use-attribute-index";

import { useAttributeStrip } from "./use-attribute-strip";

import type {
  QueryFilterRule,
  QueryState,
} from "../../../../../query-link/components/query-language/query-language.types";
import type { QueryCatalog } from "../../../../query-bar.types";
import type { Attribute } from "../../../attribute-menu/attribute-menu.types";

const {
  toDrawing: toDrawingWith,
  toEditedAt,
  toFacets,
  toWritten,
} = renderHook(() => useAttributeStrip()).result.current;

const CATALOG: QueryCatalog = {
  attributes: SAMPLE_ATTRIBUTES,
  displays: [],
  layouts: [],
  views: [],
};
const EMPTY: QueryState = { display: [], layout: "table" };
const red: QueryFilterRule = {
  either: "a",
  field: "color",
  operator: "IS",
  values: ["red"],
};
const placed: QueryFilterRule = {
  field: "place",
  operator: "IS",
  values: ["north"],
};
const round: QueryFilterRule = {
  either: "a",
  field: "shape",
  operator: "IS",
  values: ["round"],
};

const { setSlice } = renderHook(() => useQueryCatalog()).result.current;
const { indexAttributes } = renderHook(() => useAttributeIndex()).result
  .current;
const { canScore } = renderHook(() => useQuerySlices()).result.current;

const toDrawing = (
  catalog: Parameters<typeof toDrawingWith>[0],
  value: Parameters<typeof toDrawingWith>[1],
): ReturnType<typeof toDrawingWith> => toDrawingWith(catalog, value, canScore);

/** The places a strip's facets are drawn in. */
const toFacetOrder = (strip: "filter" | "group", query: QueryState): number[] =>
  toFacets({
    catalog: CATALOG,
    editedAt: -1,
    isFollowing: false,
    names: [],
    onValues: () => undefined,
    query,
    renderValues: () => createElement("span"),
    source: {
      index: indexAttributes(CATALOG.attributes),
      onChange: () => undefined,
      query,
      strip,
    },
    strip,
  }).map(({ actions }) => (actions && "at" in actions ? actions.at : -1));

describe("attribute-query-strip utilities", () => {
  describe("toDrawing", () => {
    it("ranks by relevance only where some attribute's text can be", () => {
      const rule = { either: "a", field: "x", values: ["am"] };
      const filtering = {
        rules: [
          { ...rule, operator: "CONTAINS" as const },
          { ...rule, operator: "CONTAINS" as const },
        ],
      };
      const text = {
        name: "X",
        note: "",
        slug: "x",
        valueType: "TEXT" as const,
      };
      const drawn = (operators: string[]): boolean =>
        toDrawing(
          {
            ...CATALOG,
            attributes: [
              {
                ...BARE_ATTRIBUTE,
                ...text,
                operators,
              },
            ],
          },
          { ...EMPTY, filtering },
        ).isScored;

      expect(drawn(["CONTAINS"])).toBe(true);
      expect(drawn(["IS"])).toBe(false);
    });
  });

  describe(toEditedAt, () => {
    it("follows the filter, then its or", () => {
      const rules = [red, placed, round];
      const edited = { either: "a", field: "color" };

      expect(toEditedAt(rules, { ...edited, at: 0 })).toBe(0);
      expect(toEditedAt([placed, red], { ...edited, at: 0 })).toBe(1);
      expect(toEditedAt([placed, round], edited)).toBe(1);
      expect(toEditedAt([placed], edited)).toBe(-1);
      expect(toEditedAt([round], { either: undefined, field: "color" })).toBe(
        -1,
      );
    });
  });

  describe(toFacetOrder, () => {
    it("draws an or together", () => {
      const query = { ...EMPTY, filtering: { rules: [red, placed, round] } };

      expect(toFacetOrder("filter", query)).toStrictEqual([0, 2, 1]);
      expect(toFacetOrder("group", query)).toStrictEqual([]);
    });
  });

  describe("what a site gives", () => {
    it("carries nothing only the bar sets", () => {
      expectTypeOf<Attribute>().not.toHaveProperty("standing");
      expectTypeOf<Attribute>().not.toHaveProperty("replaces");
      expectTypeOf<Attribute>().not.toHaveProperty("isSortHeading");
    });
  });

  describe("toWritten", () => {
    const place = { field: "place", order: "ASCENDING" as const };
    const color = { field: "color", order: "ASCENDING" as const };
    const placed: QueryCatalog = { ...CATALOG, defaultSort: place };
    const sorted = (
      catalog: QueryCatalog,
      from: QueryState["sorting"],
      to: NonNullable<QueryState["sorting"]>["facets"],
    ): QueryState["sorting"] => {
      const value = { ...EMPTY, ...(from && { sorting: from }) };
      const drawing = toDrawing(catalog, value);

      return toWritten(
        value,
        { ...drawing, setSlice },
        {
          ...drawing.query,
          sorting: { facets: to },
        },
      ).sorting;
    };

    it("drops a default reversed back to how it stands", () => {
      const from = { facets: [{ ...place, order: "DESCENDING" as const }] };

      expect(sorted(placed, from, [place])).toBeUndefined();
    });

    it("drops a default left alone by clearing what replaced it", () => {
      expect(
        sorted(placed, { facets: [color, place] }, [place]),
      ).toBeUndefined();
    });

    it("drops a default that would stand after the sorts written", () => {
      const catalog = { ...placed, exclusiveSorts: [["place", "color"]] };
      const shape = { field: "shape", order: "ASCENDING" as const };

      expect(sorted(catalog, undefined, [shape, place])).toStrictEqual({
        facets: [shape],
      });
    });

    it("keeps a default that another sort replaces, once chosen", () => {
      expect(sorted(placed, { facets: [color] }, [color, place])).toStrictEqual(
        {
          facets: [color, place],
        },
      );
    });

    it("writes a newly picked relevance best first", () => {
      const value: QueryState = {
        ...EMPTY,
        filtering: {
          rules: [{ field: "label", operator: "MATCHES", values: ["a"] }],
        },
        sorting: { facets: [{ field: "color", order: "ASCENDING" }] },
      };
      const drawing = toDrawing(CATALOG, value);
      const next = {
        ...drawing.query,
        sorting: {
          facets: [
            { field: "color", order: "ASCENDING" as const },
            { field: "relevance", order: "ASCENDING" as const },
          ],
        },
      };

      expect(
        toWritten(value, { ...drawing, setSlice }, next).sorting?.facets[1],
      ).toStrictEqual({
        field: "relevance",
        order: "DESCENDING",
      });
    });

    it("is the caller's query when only the standing default is dropped", () => {
      const catalog: QueryCatalog = {
        ...CATALOG,
        defaultSort: { field: "place", order: "ASCENDING" },
      };
      const drawing = toDrawing(catalog, EMPTY);
      const { sorting: _sorting, ...next } = drawing.query;

      expect(toWritten(EMPTY, { ...drawing, setSlice }, next)).toBe(EMPTY);
    });
  });
});
