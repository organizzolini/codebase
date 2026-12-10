import { describe, expect, it } from "vitest";

import {
  groupStatedParts,
  mergeSequences,
  plainSequence,
  preferDecomposed,
  rankSequences,
  sequenceKey,
  splitSequence,
  splitWord,
  wordSensesByForm,
} from "./morphemize-word.utilities";

import type { Affix } from "./morphemize-word.types";

/** An affix of a form and kind, used `usage` times. */
function affix(form: string, kind: "prefix" | "suffix", usage = 1): Affix {
  return { form, kind, morphemeId: `${kind}-${form}`, usage };
}

/** A root piece. */
function root(form: string): {
  form: string;
  kind: string;
  morphemeId: null;
  usage: number;
} {
  return { form, kind: "root", morphemeId: null, usage: 0 };
}

/** The forms of a split, joined in word order. */
function shape(split: {
  prefixes: Affix[];
  root: string;
  suffixes: Affix[];
}): string {
  return [
    ...split.prefixes.map(({ form }) => form),
    split.root,
    ...split.suffixes.map(({ form }) => form),
  ].join("+");
}

describe("morphemize-word utilities", () => {
  describe(splitWord, () => {
    const affixes = [
      affix("un", "prefix"),
      affix("re", "prefix"),
      affix("ness", "suffix"),
      affix("ing", "suffix"),
      affix("er", "suffix"),
      affix("s", "suffix"),
    ];

    it("peels prefixes and suffixes in word order", () => {
      expect(
        splitWord("unhappiness", affixes, 4).map((split) => shape(split)),
      ).toContain("un+happy+ness");
    });

    it("keeps the unsplit word and every shorter split", () => {
      const shapes = splitWord("unhappiness", affixes, 4).map((split) =>
        shape(split),
      );

      expect(shapes).toContain("unhappiness");
      expect(shapes).toContain("un+happiness");
      expect(shapes).toContain("unhappy+ness");
    });

    it("stacks suffixes inner to outer in word order", () => {
      expect(
        splitWord("workers", affixes, 4).map((split) => shape(split)),
      ).toContain("work+er+s");
    });

    it("restores a dropped e and a y written as i", () => {
      const shapes = splitWord("hating", affixes, 1).map((split) =>
        shape(split),
      );

      expect(shapes).toStrictEqual(
        expect.arrayContaining(["hat+ing", "hate+ing"]),
      );
    });

    it("stops at the affix budget", () => {
      const shapes = splitWord("rereading", affixes, 1).map((split) =>
        shape(split),
      );

      expect(shapes).not.toContain("re+read+ing");
      expect(
        splitWord("rereading", affixes, 3).map((split) => shape(split)),
      ).toContain("re+read+ing");
    });

    it("leaves no root shorter than the minimum", () => {
      expect(
        splitWord("ui", [affix("i", "suffix")], 4).map((split) => shape(split)),
      ).toStrictEqual(["ui"]);
    });

    it("lists each split once", () => {
      const shapes = splitWord("unhappiness", affixes, 4).map((split) =>
        shape(split),
      );

      expect(new Set(shapes).size).toBe(shapes.length);
    });
  });

  describe(rankSequences, () => {
    it("orders by length, then productivity, then key", () => {
      const three = plainSequence(
        [affix("un", "prefix"), root("a"), affix("ness", "suffix")],
        false,
      );
      const heavy = plainSequence(
        [{ ...affix("un", "prefix"), usage: 5 }, root("b")],
        false,
      );
      const light = plainSequence([root("c"), affix("er", "suffix")], false);
      const second = plainSequence([root("a"), affix("er", "suffix")], false);

      expect(
        rankSequences([three, light, second, heavy]).map((sequence) =>
          sequenceKey(sequence),
        ),
      ).toStrictEqual([
        "prefix:un|root:b",
        "root:a|suffix:er",
        "root:c|suffix:er",
        "prefix:un|root:a|suffix:ness",
      ]);
    });

    it("does not change its input", () => {
      const input = [
        plainSequence([root("b"), affix("er", "suffix")], false),
        plainSequence([root("a"), affix("er", "suffix")], false),
      ];

      rankSequences(input);

      expect(input[0] && sequenceKey(input[0])).toBe("root:b|suffix:er");
    });
  });

  describe(mergeSequences, () => {
    it("merges equal pieces and keeps the stated reading", () => {
      const pieces = [root("a"), affix("er", "suffix")];
      const merged = mergeSequences([
        plainSequence(pieces, false),
        plainSequence(pieces, true),
        plainSequence(pieces, false),
      ]);

      expect(merged).toHaveLength(1);
      expect(merged[0]?.stated).toBe(true);
    });
  });

  describe(preferDecomposed, () => {
    it("drops the whole word as one root when a decomposition exists", () => {
      const whole = plainSequence([root("unhappy")], false);
      const split = plainSequence(
        [affix("un", "prefix"), root("happy")],
        false,
      );

      expect(preferDecomposed([whole, split])).toStrictEqual([split]);
      expect(preferDecomposed([whole])).toStrictEqual([whole]);
      expect(preferDecomposed([])).toStrictEqual([]);
    });
  });

  describe(groupStatedParts, () => {
    it("groups parts by morphemization and sorts each by position", () => {
      const part = (
        morphemizationId: string,
        position: number,
        form: string,
        kind: string,
      ): Parameters<typeof groupStatedParts>[0][number] => ({
        form,
        kind,
        morphemeId: `${kind}-${form}`,
        morphemizationId,
        position,
        usage: 2,
      });
      const sequences = groupStatedParts([
        part("z", 1, "happy", "root"),
        part("z", 0, "un", "prefix"),
        part("y", 0, "doable", "root"),
      ]);

      expect(sequences.map((sequence) => sequenceKey(sequence))).toStrictEqual([
        "prefix:un|root:happy",
        "root:doable",
      ]);
      expect(sequences.map(({ productivity }) => productivity)).toStrictEqual([
        2, 0,
      ]);
      expect(sequences.every(({ stated }) => stated)).toBe(true);
    });
  });

  describe(splitSequence, () => {
    it("reads prefixes, the root, then suffixes, unstated", () => {
      const sequence = splitSequence(
        {
          prefixes: [affix("un", "prefix", 3)],
          root: "happy",
          suffixes: [affix("ness", "suffix", 4)],
        },
        { form: "happy", morphemeId: "root-id" },
      );

      expect(sequenceKey(sequence)).toBe("prefix:un|root:happy|suffix:ness");
      expect(sequence.productivity).toBe(7);
      expect(sequence.stated).toBe(false);
      expect(sequence.morphemes[1]?.morphemeId).toBe("root-id");
    });
  });

  describe(wordSensesByForm, () => {
    it("groups senses by form and keeps a bare entry as an empty list", () => {
      const row = {
        etymologyNumber: 0,
        examples: null,
        form: "happy",
        gloss: "Glad.",
        partOfSpeech: "adj",
        position: 0,
        senseId: "s1",
        wordId: "w1",
      };
      const grouped = wordSensesByForm([
        row,
        { ...row, form: "kind", gloss: null, position: null, senseId: null },
      ]);

      expect(grouped.get("happy")).toStrictEqual([
        {
          etymologyNumber: 0,
          examples: [],
          gloss: "Glad.",
          partOfSpeech: "adj",
          position: 0,
          senseId: "s1",
          source: "lexicon",
          wordId: "w1",
        },
      ]);
      expect(grouped.get("kind")).toStrictEqual([]);
    });
  });
});
