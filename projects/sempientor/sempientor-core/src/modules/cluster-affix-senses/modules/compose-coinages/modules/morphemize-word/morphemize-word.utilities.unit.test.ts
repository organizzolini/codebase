import { describe, expect, it } from "vitest";

import {
  affixForms,
  caseVariants,
  groupSplitParts,
  mergeSequences,
  plainSequence,
  preferDecomposed,
  rankSequences,
  sequenceKey,
  splitSequence,
  splitWord,
  wordSensesByForm,
} from "./morphemize-word.utilities";

import type { Affix, PlainRootPiece } from "./morphemize-word.types";

/** An affix of a form and kind, used `usage` times. */
function affix(form: string, kind: "prefix" | "suffix", usage = 1): Affix {
  return { form, kind, morphemeId: `${kind}-${form}`, usage };
}

/** A root piece. */
function root(form: string): PlainRootPiece {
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
  describe(affixForms, () => {
    it("gives every substring of the word", () => {
      expect(affixForms("ab")).toStrictEqual(
        expect.arrayContaining(["a", "b", "ab"]),
      );
    });

    it("adds a silent e to each substring and an i written for y", () => {
      const forms = affixForms("hating");

      expect(forms).toStrictEqual(
        expect.arrayContaining(["hat", "hate", "ing", "ie"]),
      );
      expect(affixForms("hi")).toStrictEqual(expect.arrayContaining(["hy"]));
    });

    it("lists each form once", () => {
      const forms = affixForms("anna");

      expect(new Set(forms).size).toBe(forms.length);
    });
  });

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

    it("reaches the full depth of four affixes and no further", () => {
      const stacked = ["un", "re", "read", "ing", "er"].join("");
      const four = [
        affix("un", "prefix"),
        affix("re", "prefix"),
        affix("ing", "suffix"),
        affix("er", "suffix"),
      ];

      expect(
        splitWord(stacked, four, 4).map((split) => shape(split)),
      ).toContain("un+re+read+ing+er");
      expect(
        splitWord(stacked, four, 3).map((split) => shape(split)),
      ).not.toContain("un+re+read+ing+er");
    });

    it("stays bounded on a long word made of one affix", () => {
      const splits = splitWord("un".repeat(32), [affix("un", "prefix")], 4);

      expect(splits).toHaveLength(5);
      expect(Math.max(...splits.map(({ prefixes }) => prefixes.length))).toBe(
        4,
      );
    });

    it("lists each split once", () => {
      const shapes = splitWord("unhappiness", affixes, 4).map((split) =>
        shape(split),
      );

      expect(new Set(shapes).size).toBe(shapes.length);
    });
  });

  describe(rankSequences, () => {
    it("ranks a stated reading before a shorter peeled one", () => {
      const peeled = plainSequence(
        [affix("un", "prefix"), root("happiness")],
        false,
      );
      const stated = plainSequence(
        [affix("un", "prefix"), root("happy"), affix("ness", "suffix")],
        true,
      );

      expect(
        rankSequences([peeled, stated]).map((sequence) => sequence.stated),
      ).toStrictEqual([true, false]);
    });

    it("orders by length, then affixUsage, then key", () => {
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

  describe(caseVariants, () => {
    it("lists each spelling once", () => {
      expect(caseVariants(["read"])).toStrictEqual(["read", "Read", "READ"]);
      expect(caseVariants(["a"])).toStrictEqual(["a", "A"]);
    });
  });

  describe(mergeSequences, () => {
    it("merges equal pieces and keeps the first, which is stated", () => {
      const pieces = [root("a"), affix("er", "suffix")];
      const merged = mergeSequences([
        plainSequence(pieces, true),
        plainSequence(pieces, false),
        plainSequence(pieces, false),
      ]);

      expect(merged).toHaveLength(1);
      expect(merged[0]?.stated).toBe(true);
    });
  });

  describe(preferDecomposed, () => {
    it("drops the whole word as one root when an etymology states a breakdown", () => {
      const whole = plainSequence([root("unhappy")], false);
      const split = plainSequence([affix("un", "prefix"), root("happy")], true);

      expect(preferDecomposed([whole, split])).toStrictEqual([split]);
      expect(preferDecomposed([whole])).toStrictEqual([whole]);
    });

    it("keeps the whole word beside a peeled breakdown no etymology states", () => {
      const whole = plainSequence([root("read")], false);
      const peeled = plainSequence([affix("re", "prefix"), root("ad")], false);

      expect(preferDecomposed([whole, peeled])).toStrictEqual([whole, peeled]);
      expect(preferDecomposed([])).toStrictEqual([]);
    });
  });

  describe(groupSplitParts, () => {
    it("groups parts by split and sorts each by position, stated only when listed", () => {
      const part = (
        splitId: string,
        position: number,
        form: string,
        kind: "prefix" | "root",
        inWiktionary = true,
      ): Parameters<typeof groupSplitParts>[0][number] => ({
        form,
        inWiktionary,
        kind,
        morphemeId: `${kind}-${form}`,
        position,
        splitId,
        usage: 2,
      });
      const sequences = groupSplitParts([
        part("z", 1, "happy", "root"),
        part("z", 0, "un", "prefix"),
        part("y", 0, "doable", "root", false),
      ]);

      expect(sequences.map((sequence) => sequenceKey(sequence))).toStrictEqual([
        "prefix:un|root:happy",
        "root:doable",
      ]);
      expect(sequences.map(({ affixUsage }) => affixUsage)).toStrictEqual([
        2, 0,
      ]);
      expect(sequences.map(({ stated }) => stated)).toStrictEqual([
        true,
        false,
      ]);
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
      expect(sequence.affixUsage).toBe(7);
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
