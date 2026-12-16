import { describe, expect, it } from "vitest";

import { buildWordlikenessModel } from "../../score-wordlikeness.utilities";

import {
  buildInventory,
  compareGaps,
  enumerateSyllables,
  formOf,
  groupOccupants,
  onlyRow,
  rankSequences,
  wordOf,
} from "./survey-phonotactic.utilities";

import type { Inventory, SlotBounds } from "./survey-phonotactic.types";

/** The bounds that leave the tiny inventory's longest syllable whole. */
const WIDE: SlotBounds = {
  maximumCoda: 2,
  maximumNucleus: 2,
  maximumOnset: 2,
};

/** Segments shown at each position of a tiny corpus. */
const SEGMENTS = [
  { segment: "s", slot: "onset", slotIndex: 0 },
  { segment: "p", slot: "onset", slotIndex: 0 },
  { segment: "p", slot: "onset", slotIndex: 1 },
  { segment: "a", slot: "nucleus", slotIndex: 0 },
  { segment: "ɪ", slot: "nucleus", slotIndex: 1 },
  { segment: "t", slot: "coda", slotIndex: 0 },
  { segment: "s", slot: "coda", slotIndex: 1 },
] as const;

// `s` may not precede `a`, so a lone `s` onset fails, and `ɪ` never ends a syllable.
/** The pairs the tiny corpus shows. */
const PAIRS = [
  ["^", "s"],
  ["^", "p"],
  ["s", "p"],
  ["p", "a"],
  ["a", "ɪ"],
  ["a", "t"],
  ["a", "$"],
  ["ɪ", "t"],
  ["t", "s"],
  ["t", "$"],
  ["s", "$"],
].map(([preceding = "", following = ""]) => ({ following, preceding }));

/** The forms of every syllable the inventory allows, sorted. */
function forms(bounds: SlotBounds): string[] {
  return [...enumerateSyllables(inventory(), bounds)]
    .map((syllable) => formOf(syllable))
    .toSorted();
}

/** The inventory the tiny tables describe. */
function inventory(): Inventory {
  return buildInventory(SEGMENTS, PAIRS);
}

describe("phonotactic survey utilities", () => {
  describe(buildInventory, () => {
    it("lists each position's segments in code unit order and keeps every pair", () => {
      const built = inventory();

      expect(built.positions.get("onset\t0")).toStrictEqual(["p", "s"]);
      expect(built.positions.get("coda\t1")).toStrictEqual(["s"]);
      expect(built.pairs.has("^\ts")).toBe(true);
      expect(built.pairs.has("s\ts")).toBe(false);
    });
  });

  describe(enumerateSyllables, () => {
    it("allows only syllables whose every position and adjacent pair, edges included, is shown", () => {
      expect(forms(WIDE)).toStrictEqual(
        [
          "/pa/",
          "/pat/",
          "/pats/",
          "/paɪt/",
          "/paɪts/",
          "/spa/",
          "/spat/",
          "/spats/",
          "/spaɪt/",
          "/spaɪts/",
        ].toSorted(),
      );
    });

    it("needs the pair to the end marker and the pair from the start marker", () => {
      // /paɪ/ would need ɪ$, and /a/ would need ^a; neither is shown.
      expect(forms(WIDE)).not.toContain("/paɪ/");
      expect(forms(WIDE)).not.toContain("/a/");
    });

    it("holds each slot to its bound", () => {
      expect(
        forms({ maximumCoda: 0, maximumNucleus: 1, maximumOnset: 0 }),
      ).toStrictEqual([]);
      expect(
        forms({ maximumCoda: 1, maximumNucleus: 1, maximumOnset: 1 }),
      ).toStrictEqual(["/pa/", "/pat/"]);
      expect(
        forms({ maximumCoda: 0, maximumNucleus: 1, maximumOnset: 2 }),
      ).toStrictEqual(["/pa/", "/spa/"]);
    });
  });

  describe(groupOccupants, () => {
    it("keys the words of each monosyllabic transcription by its unstressed form", () => {
      const occupants = new Map<string, string[]>();

      const rejected = groupOccupants(
        [
          { ipa: "/ˈpat/", wordIds: ["a"] },
          { ipa: "/pat/", wordIds: ["b", "c"] },
          { ipa: "/ˈpa.ta/", wordIds: ["d"] },
          { ipa: "/p/", wordIds: ["e"] },
          { ipa: "/ˈɹæv(ɪ)n/", wordIds: ["f"] },
        ],
        occupants,
      );

      // The optional-segment transcription is rejected, and so is /p/, which has no nucleus.
      expect(rejected).toBe(2);

      expect(occupants).toStrictEqual(new Map([["/pat/", ["a", "b", "c"]]]));
    });
  });

  describe(rankSequences, () => {
    const model = buildWordlikenessModel(
      [
        { probability: 0.75, segment: "p", slot: "onset", slotIndex: 0 },
        { probability: 0.25, segment: "s", slot: "onset", slotIndex: 0 },
        { probability: 1, segment: "p", slot: "onset", slotIndex: 1 },
        { probability: 1, segment: "a", slot: "nucleus", slotIndex: 0 },
        { probability: 1, segment: "ɪ", slot: "nucleus", slotIndex: 1 },
        { probability: 0.5, segment: "t", slot: "coda", slotIndex: 0 },
        { probability: 0.5, segment: "s", slot: "coda", slotIndex: 0 },
        { probability: 1, segment: "s", slot: "coda", slotIndex: 1 },
      ],
      [],
    );

    it("separates the attested from the gaps, best score first, ties by form", () => {
      const ranking = rankSequences({
        bounds: WIDE,
        inventory: inventory(),
        limit: 100,
        model,
        occupied: new Map([["/pat/", []]]),
      });

      expect(ranking.attested.map(({ form }) => form)).toStrictEqual(["/pat/"]);
      expect(ranking.attested[0]?.score).toBeGreaterThan(0);
      expect(ranking.enumerated).toBe(10);
      expect(ranking.unattested).toBe(9);
      expect(ranking.gaps.map(({ form }) => form)).not.toContain("/pat/");
      expect(ranking.gaps.toSorted(compareGaps)).toStrictEqual(ranking.gaps);
    });

    it("keeps exactly the best under a cap smaller than the pending buffer", () => {
      const all = rankSequences({
        bounds: WIDE,
        inventory: inventory(),
        limit: 100,
        model,
        occupied: new Map(),
      });

      for (const limit of [1, 2, 3, 4]) {
        const capped = rankSequences({
          bounds: WIDE,
          inventory: inventory(),
          limit,
          model,
          occupied: new Map(),
        });

        expect(capped.gaps).toStrictEqual(all.gaps.slice(0, limit));
        expect(capped.unattested).toBe(10);
      }
    });
  });

  describe(wordOf, () => {
    it("picks the first word by id, and none when no word carries the sound", () => {
      expect(wordOf(["b", "a"])).toBe("a");
      expect(wordOf([])).toBeNull();
      expect(wordOf(undefined)).toBeNull();
    });
  });

  describe(compareGaps, () => {
    it("orders by score, then form", () => {
      expect(
        compareGaps(
          { form: "/b/", score: 0.5, unseen: 0 },
          { form: "/a/", score: 0.5, unseen: 0 },
        ),
      ).toBe(1);
      expect(
        compareGaps(
          { form: "/a/", score: 0.4, unseen: 0 },
          { form: "/b/", score: 0.5, unseen: 0 },
        ),
      ).toBeGreaterThan(0);
    });
  });

  describe(onlyRow, () => {
    it("returns the first row, or throws the message when there is none", () => {
      expect(onlyRow([1, 2], "none")).toBe(1);
      expect(() => onlyRow([], "none")).toThrow("none");
    });
  });
});
