import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { SAMPLE_ATTRIBUTES } from "../../attribute-menu.fixtures";
import { useAttributeIndex } from "../../components/attribute-index/hooks/use-attribute-index/use-attribute-index";
import { useAttributePicks } from "../use-attribute-picks/use-attribute-picks";

import { useFacetToggle } from "./use-facet-toggle";

import type { QueryState } from "../../../../../query-link/components/query-language/query-language.types";
import type { AttributeStrip } from "../../attribute-menu.types";

const { pickedSlugs, toFacets } = renderHook(() => useAttributePicks()).result
  .current;
const { toggleFacet: toggleFacetWith } = renderHook(() => useFacetToggle())
  .result.current;
const { indexAttributes } = renderHook(() => useAttributeIndex()).result
  .current;

const toggleFacet = (
  index: Parameters<typeof toggleFacetWith>[0],
  query: Parameters<typeof toggleFacetWith>[1],
  at: Omit<Parameters<typeof toggleFacetWith>[2], "toFacets">,
): ReturnType<typeof toggleFacetWith> =>
  toggleFacetWith(index, query, { ...at, toFacets });

const INDEX = indexAttributes(SAMPLE_ATTRIBUTES);

const EMPTY: QueryState = {
  display: [],
  filtering: { rules: [] },
  layout: "table",
};

const grouped = (...facets: readonly string[]): QueryState => ({
  ...EMPTY,
  grouping: { facets },
});

/** A sort, a leading minus meaning descending. */
const sorted = (...facets: readonly string[]): QueryState => ({
  ...EMPTY,
  sorting: {
    facets: facets.map((facet) =>
      facet.startsWith("-")
        ? { field: facet.slice(1), order: "DESCENDING" }
        : { field: facet, order: "ASCENDING" },
    ),
  },
});

const facet = (
  strip: "group" | "sort",
  query: QueryState,
  path: string,
): QueryState => toggleFacet(INDEX, query, { path: path.split("/"), strip });

/** A box's state over what it covers. */
const boxState = (
  covered: readonly string[] | undefined,
  picked: ReadonlySet<string>,
): string => {
  const count = (covered ?? []).filter((slug) => picked.has(slug)).length;

  if (count === 0) return "off";

  return count === covered?.length ? "on" : "partial";
};

const stateOf = (
  query: QueryState,
  slug: string,
  strip: AttributeStrip = "filter",
): string =>
  boxState(
    INDEX.covered[strip].get(slug),
    pickedSlugs(INDEX, query, { strip }),
  );

describe("attribute menu", () => {
  describe("group and sort ticks", () => {
    it("adds a root in place of its first picked attribute", () => {
      const query = grouped("place", "shape", "kind", "color");

      expect(facet("group", query, "look")).toStrictEqual(
        grouped("place", "look", "kind"),
      );
      expect(facet("group", grouped("place"), "look")).toStrictEqual(
        grouped("place", "look"),
      );
    });

    it("leaves the other three of a root of four, in order and place", () => {
      const query = facet(
        "group",
        grouped("place", "look", "kind"),
        "look/shape",
      );

      expect(query).toStrictEqual(
        grouped("place", "color", "finish", "weight-by-ten", "kind"),
      );
      expect(stateOf(query, "look", "group")).toBe("partial");
      expect(stateOf(query, "weight", "group")).toBe("on");
    });

    it("keeps a sort's direction over the attributes it splits into", () => {
      expect(
        facet("sort", sorted("-look", "place"), "look/shape"),
      ).toStrictEqual(sorted("-color", "-finish", "-weight", "place"));
    });

    it("lists an attribute once when its root is split", () => {
      expect(
        facet("sort", sorted("color", "look"), "look/shape"),
      ).toStrictEqual(sorted("color", "finish", "weight"));
    });

    it("groups by an attribute's first step and clears any step", () => {
      const query = facet("group", EMPTY, "look/weight");

      expect(query).toStrictEqual(grouped("weight-by-ten"));
      expect(
        facet("group", grouped("weight-by-hundred"), "look/weight").grouping,
      ).toBeUndefined();
    });

    it.each([
      ["record/kind", grouped("kind")],
      ["record", grouped("kind")],
      ["record", grouped("record")],
    ])("never removes a required grouping by %s", (path, query) => {
      expect(facet("group", query, path)).toBe(query);
    });

    it("keeps a required grouping split from its root", () => {
      const query = grouped("record", "place");

      expect(facet("group", query, "record")).toBe(query);
      expect(facet("group", grouped("look", "kind"), "look")).toStrictEqual(
        grouped("kind"),
      );
    });

    it.each(["record/texture", "record/status"])(
      "leaves the query alone for %s",
      (path) => {
        expect(facet("group", EMPTY, path)).toBe(EMPTY);
      },
    );
  });
});
