import { describe, expect, it } from "vitest";

import {
  countFacetUsage,
  findNearDuplicateGroups,
  mergeClashGroups,
  reserveRewriteFacets,
  sortInGrammarOrder,
} from "./distinctness.utilities";

import type { Facet } from "../../../prompt/prompt.types";
import type { StoredAffirmation } from "../../affirmation-graph.types";

describe("distinctness utilities", () => {
  /** A stored line of the given grammar with the given id, rank and text. */
  function stored(
    id: string,
    grammarId: string,
    rank: number,
    text: string,
  ): StoredAffirmation {
    return { grammarId, id, rank, text };
  }

  describe(findNearDuplicateGroups, () => {
    it('groups the repeated "We trust the unknown together" lines (two ids, keeper the earlier one)', () => {
      expect(
        findNearDuplicateGroups([
          stored("a", "one", 1, "We trust the unknown together"),
          stored("b", "two", 1, "We trust the unknown together"),
        ]),
      ).toStrictEqual([
        {
          keeperId: "a",
          memberIds: ["a", "b"],
          reason: "the same text",
        },
      ]);
    });

    it('groups lines with the same content words ("I trust the unknown" and "I will trust the unknown")', () => {
      expect(
        findNearDuplicateGroups([
          stored("a", "one", 1, "I trust the unknown"),
          stored("b", "one", 2, "I will trust the unknown"),
        ]),
      ).toStrictEqual([
        {
          keeperId: "a",
          memberIds: ["a", "b"],
          reason: "overlapping content words",
        },
      ]);
    });

    it("groups lines that only differ by grammar words, which the unfiltered overlap would miss", () => {
      expect(
        findNearDuplicateGroups([
          stored("a", "one", 1, "Shown the way"),
          stored("b", "one", 2, "I will have been shown the way"),
        ]),
      ).toStrictEqual([
        {
          keeperId: "a",
          memberIds: ["a", "b"],
          reason: "overlapping content words",
        },
      ]);
    });

    it('keeps "I trust the unknown" and "I fear the unknown" apart, since they share one content word of three', () => {
      expect(
        findNearDuplicateGroups([
          stored("a", "one", 1, "I trust the unknown"),
          stored("b", "one", 2, "I fear the unknown"),
        ]),
      ).toStrictEqual([]);
    });

    it("groups two lines that share exactly the overlap threshold, three content words of five", () => {
      expect(
        findNearDuplicateGroups([
          stored("a", "one", 1, "Ember tide stone river"),
          stored("b", "one", 2, "Ember tide stone ocean"),
        ]),
      ).toStrictEqual([
        {
          keeperId: "a",
          memberIds: ["a", "b"],
          reason: "overlapping content words",
        },
      ]);
    });

    it("puts three lines in one group when the first matches the second and the second the third, but the first not the third", () => {
      expect(
        findNearDuplicateGroups([
          stored("a", "one", 1, "Ember tide stone river"),
          stored("b", "one", 2, "Tide stone river harbor"),
          stored("c", "one", 3, "Stone river harbor lantern"),
        ]),
      ).toStrictEqual([
        {
          keeperId: "a",
          memberIds: ["a", "b", "c"],
          reason: "overlapping content words",
        },
      ]);
    });

    it("leaves distinct lines alone (the dog, the cliff, the white rose)", () => {
      expect(
        findNearDuplicateGroups([
          stored("a", "one", 1, "The dog guards the gate"),
          stored("b", "one", 2, "The cliff holds the wind"),
          stored("c", "one", 3, "The white rose opens slowly"),
        ]),
      ).toStrictEqual([]);
    });
  });

  describe(sortInGrammarOrder, () => {
    it("lists lines by grammar position, then by rank", () => {
      const grammars = [
        { emoji: "1", examples: [], id: "two", name: "Two", note: "" },
        { emoji: "2", examples: [], id: "one", name: "One", note: "" },
      ];

      expect(
        sortInGrammarOrder(
          [
            stored("a", "one", 2, "first grammar, second rank"),
            stored("b", "two", 2, "second grammar, second rank"),
            stored("c", "one", 1, "first grammar, first rank"),
            stored("d", "two", 1, "second grammar, first rank"),
          ],
          grammars,
        ).map(({ id }) => id),
      ).toStrictEqual(["d", "b", "c", "a"]);
    });
  });

  describe(mergeClashGroups, () => {
    const lines = [
      stored("a", "one", 1, "first"),
      stored("b", "one", 2, "second"),
      stored("c", "one", 3, "third"),
      stored("d", "one", 4, "fourth"),
    ];

    it("ignores unknown ids and groups of one and fixes a keeper outside its group", () => {
      expect(
        mergeClashGroups(
          [],
          [
            {
              keeperId: "zzz",
              memberIds: ["a", "b", "unknown"],
              reason: "r1",
            },
            { keeperId: "c", memberIds: ["c", "nope"], reason: "r2" },
          ],
          lines,
        ),
      ).toStrictEqual([{ keeperId: "a", memberIds: ["a", "b"], reason: "r1" }]);
    });

    it("merges a judged group and a deterministic group that share a line", () => {
      expect(
        mergeClashGroups(
          [{ keeperId: "a", memberIds: ["a", "b"], reason: "same text" }],
          [{ keeperId: "b", memberIds: ["b", "c"], reason: "same core" }],
          lines,
        ),
      ).toStrictEqual([
        {
          keeperId: "a",
          memberIds: ["a", "b", "c"],
          reason: "same text; same core",
        },
      ]);
    });
  });

  describe(reserveRewriteFacets, () => {
    it("gives each rewrite the least-used facet left, counting the ones given before it", () => {
      expect(
        reserveRewriteFacets(
          [
            { count: 2, facetName: "Ember" },
            { count: 0, facetName: "Tide" },
            { count: 0, facetName: "Stone" },
          ],
          3,
        ),
      ).toStrictEqual(["Tide", "Stone", "Tide"]);
    });

    it("gives no facet when there are none", () => {
      expect(reserveRewriteFacets([], 2)).toStrictEqual([undefined, undefined]);
    });
  });

  describe(countFacetUsage, () => {
    it("counts tagged lines per facet, and skips untagged ones", () => {
      const facets: Facet[] = [
        { imagery: "i0", lesson: "l0", name: "Ember" },
        { imagery: "i1", lesson: "l1", name: "Tide" },
        { imagery: "i2", lesson: "l2", name: "Stone" },
      ];
      const lines: StoredAffirmation[] = [
        { ...stored("a", "one", 1, "I glow"), facetName: "Ember" },
        { ...stored("b", "one", 2, "I glow again"), facetName: "Ember" },
        { ...stored("c", "two", 1, "I rise"), facetName: "Tide" },
        stored("d", "two", 2, "I wait with no facet"),
      ];

      expect(countFacetUsage(lines, facets)).toStrictEqual([
        { count: 2, facetName: "Ember" },
        { count: 1, facetName: "Tide" },
        { count: 0, facetName: "Stone" },
      ]);
    });
  });
});
