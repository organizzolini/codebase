import { renderHook } from "@testing-library/react";
import { describe, expect, expectTypeOf, it } from "vitest";

import { SAMPLE_ATTRIBUTES } from "../../../../../attribute-menu/attribute-menu.fixtures";

import type {
  AttributeCatalog,
  QueryFilterRule,
  QueryState,
} from "../../../../../../query-bar.types";
import type { Attribute } from "../../../../../attribute-menu/attribute-menu.types";
import { useAttributeStrip } from "./use-attribute-strip";

const { toDrawing, toEditedAt, toFacetOrder, toMenuAttributes, toWritten } =
  renderHook(() => useAttributeStrip()).result.current;

const CATALOG: AttributeCatalog = {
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
                ...text,
                isDisabled: false,
                isFilteringRequired: false,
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

  describe("toMenuAttributes", () => {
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

  describe("what a site gives", () => {
    it("carries nothing only the bar sets", () => {
      expectTypeOf<Attribute>().not.toHaveProperty("standing");
      expectTypeOf<Attribute>().not.toHaveProperty("replaces");
      expectTypeOf<Attribute>().not.toHaveProperty("isSortHeading");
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
      sorting: { levels: [{ field: "look", order: "ASCENDING" }] },
    };

    it("is refused past the attributes a sort may reach", () => {
      const reach = (sortingAttributes: number): unknown => {
        const capped = {
          ...catalog,
          limits: { sortingAttributes, sortingLevels: 4 },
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
        limits: { sortingAttributes: 5, sortingLevels: 4 },
      };
      const twice: QueryState = {
        ...EMPTY,
        sorting: {
          levels: [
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

  describe("toWritten", () => {
    const place = { field: "place", order: "ASCENDING" as const };
    const color = { field: "color", order: "ASCENDING" as const };
    const placed: AttributeCatalog = { ...CATALOG, defaultSort: place };
    const sorted = (
      catalog: AttributeCatalog,
      from: QueryState["sorting"],
      to: NonNullable<QueryState["sorting"]>["levels"],
    ): QueryState["sorting"] => {
      const value = { ...EMPTY, ...(from && { sorting: from }) };
      const drawing = toDrawing(catalog, value);

      return toWritten(value, drawing, {
        ...drawing.query,
        sorting: { levels: to },
      }).sorting;
    };

    it("drops a default reversed back to how it stands", () => {
      const from = { levels: [{ ...place, order: "DESCENDING" as const }] };

      expect(sorted(placed, from, [place])).toBeUndefined();
    });

    it("drops a default left alone by clearing what replaced it", () => {
      expect(
        sorted(placed, { levels: [color, place] }, [place]),
      ).toBeUndefined();
    });

    it("drops a default that would stand after the sorts written", () => {
      const catalog = { ...placed, exclusiveSorts: [["place", "color"]] };
      const shape = { field: "shape", order: "ASCENDING" as const };

      expect(sorted(catalog, undefined, [shape, place])).toStrictEqual({
        levels: [shape],
      });
    });

    it("keeps a default that another sort replaces, once chosen", () => {
      expect(sorted(placed, { levels: [color] }, [color, place])).toStrictEqual(
        {
          levels: [color, place],
        },
      );
    });

    it("writes a newly picked relevance best first", () => {
      const value: QueryState = {
        ...EMPTY,
        filtering: {
          rules: [{ field: "label", operator: "MATCHES", values: ["a"] }],
        },
        sorting: { levels: [{ field: "color", order: "ASCENDING" }] },
      };
      const drawing = toDrawing(CATALOG, value);
      const next = {
        ...drawing.query,
        sorting: {
          levels: [
            { field: "color", order: "ASCENDING" as const },
            { field: "relevance", order: "ASCENDING" as const },
          ],
        },
      };

      expect(toWritten(value, drawing, next).sorting?.levels[1]).toStrictEqual({
        field: "relevance",
        order: "DESCENDING",
      });
    });

    it("is the caller's query when only the standing default is dropped", () => {
      const catalog: AttributeCatalog = {
        ...CATALOG,
        defaultSort: { field: "place", order: "ASCENDING" },
      };
      const drawing = toDrawing(catalog, EMPTY);
      const { sorting: _sorting, ...next } = drawing.query;

      expect(toWritten(EMPTY, drawing, next)).toBe(EMPTY);
    });
  });
});
