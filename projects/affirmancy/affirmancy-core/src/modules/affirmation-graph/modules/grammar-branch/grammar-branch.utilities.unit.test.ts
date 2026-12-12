import { describe, expect, it } from "vitest";

import {
  pendingFacets,
  upsertStoredAffirmations,
} from "./grammar-branch.utilities";

import type { StoredAffirmation } from "../../affirmation-graph.types";

describe("grammar branch utilities", () => {
  describe(upsertStoredAffirmations, () => {
    /** A stored line of grammar `one` with the given id, rank and text. */
    function stored(id: string, rank: number, text: string): StoredAffirmation {
      return { grammarId: "one", id, rank, text };
    }

    it("replaces an entry with the same id in place, keeping its position", () => {
      const current = [stored("a", 1, "first"), stored("b", 2, "second")];

      expect(
        upsertStoredAffirmations(current, [stored("a", 1, "rewritten")]),
      ).toStrictEqual([stored("a", 1, "rewritten"), stored("b", 2, "second")]);
    });

    it("appends an entry whose id is new, after the current ones", () => {
      const current = [stored("a", 1, "first")];

      expect(
        upsertStoredAffirmations(current, [stored("b", 2, "second")]),
      ).toStrictEqual([stored("a", 1, "first"), stored("b", 2, "second")]);
    });

    it("keeps one entry for a new id that appears twice in one update, with the last value", () => {
      expect(
        upsertStoredAffirmations(
          [],
          [stored("a", 1, "earlier"), stored("a", 1, "later")],
        ),
      ).toStrictEqual([stored("a", 1, "later")]);
    });
  });

  describe(pendingFacets, () => {
    it("lists the facets no kept line covers, in facet order", () => {
      const facets = ["a", "b", "c"].map((name) => ({
        imagery: name,
        lesson: name,
        name,
      }));

      expect(
        pendingFacets(facets, [
          { facetIndex: 1, facetName: "b", text: "kept" },
        ]),
      ).toStrictEqual([
        { facet: facets[0], index: 0 },
        { facet: facets[2], index: 2 },
      ]);
    });
  });
});
