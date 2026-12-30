import { describe, expect, it } from "vitest";

import { SAMPLE_ATTRIBUTES } from "../../attribute-menu.fixtures";

import {
  expandFacets,
  expandGrouping,
  expandSorting,
} from "./attribute-index.utilities";

describe("attribute index", () => {
  describe(expandFacets, () => {
    it("stands a root for its groupable attributes, once each, in order", () => {
      expect(
        expandFacets(SAMPLE_ATTRIBUTES, [
          "color",
          "look",
          "record",
          "weight-by-hundred",
        ]),
      ).toStrictEqual([
        "color",
        "shape",
        "finish",
        "weight-by-ten",
        "kind",
        "texture",
        "weight-by-hundred",
      ]);
    });

    it("stands a root for its sortable attributes in a sort, once each", () => {
      expect(
        expandFacets(SAMPLE_ATTRIBUTES, ["color", "look", "record"], "sort"),
      ).toStrictEqual([
        "color",
        "shape",
        "finish",
        "weight",
        "label",
        "texture",
      ]);
    });
  });

  describe(expandGrouping, () => {
    it("writes a root out as its attributes, and keeps an unknown slug", () => {
      expect(
        expandGrouping(SAMPLE_ATTRIBUTES, { facets: ["record", "typo"] }),
      ).toStrictEqual({ facets: ["kind", "texture", "typo"] });
    });

    it("leaves none where there is none, or a root has nothing to give", () => {
      const bare = SAMPLE_ATTRIBUTES.filter(({ slug }) => slug === "look");

      expect(expandGrouping(SAMPLE_ATTRIBUTES, undefined)).toBeUndefined();
      expect(expandGrouping(bare, { facets: ["look"] })).toBeUndefined();
    });
  });

  describe(expandSorting, () => {
    const facets = [
      { field: "shape", order: "DESCENDING" },
      { field: "look", order: "ASCENDING" },
    ];

    it("sorts by each attribute once, a root's in its own direction", () => {
      expect(
        expandSorting(SAMPLE_ATTRIBUTES, { facets }, 8)?.facets.slice(0, 2),
      ).toStrictEqual([
        { field: "shape", order: "DESCENDING" },
        { field: "color", order: "ASCENDING" },
      ]);
    });

    it("sorts by no more attributes than a sort takes", () => {
      expect(
        expandSorting(SAMPLE_ATTRIBUTES, { facets }, 1)?.facets,
      ).toHaveLength(1);
    });

    it("leaves none where there is none", () => {
      expect(expandSorting(SAMPLE_ATTRIBUTES, undefined, 8)).toBeUndefined();
    });
  });
});
