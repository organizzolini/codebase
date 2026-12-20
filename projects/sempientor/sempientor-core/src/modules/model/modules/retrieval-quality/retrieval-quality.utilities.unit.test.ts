import { describe, expect, it } from "vitest";

import {
  buildQualitySample,
  cosineSimilarity,
  judgeGate,
  rankExact,
  rankFunnel,
  scoreRankings,
} from "./retrieval-quality.utilities";

/** A lexicon line for an English entry whose senses carry glosses and synonyms. */
function entryLine(
  word: string,
  senses: Record<string, unknown>[],
  language = "en",
): string {
  return JSON.stringify({ lang_code: language, pos: "adj", senses, word });
}

describe("retrieval-quality utilities", () => {
  describe(cosineSimilarity, () => {
    it("is one for parallel vectors, zero for orthogonal ones and minus one for opposite ones", () => {
      expect.hasAssertions();
      expect(cosineSimilarity([1, 2], [2, 4])).toBeCloseTo(1);
      expect(cosineSimilarity([1, 0], [0, 3])).toBe(0);
      expect(cosineSimilarity([1, 2], [-1, -2])).toBeCloseTo(-1);
    });

    it("treats the missing dimensions of a shorter vector as zero", () => {
      expect.hasAssertions();
      expect(cosineSimilarity([1, 1], [1])).toBeCloseTo(Math.SQRT1_2);
    });

    it("is zero when a vector has no length", () => {
      expect.hasAssertions();
      expect(cosineSimilarity([0, 0], [1, 1])).toBe(0);
    });
  });

  describe(rankExact, () => {
    it("orders candidates by cosine similarity, best first", () => {
      expect.hasAssertions();
      expect(
        rankExact(
          [1, 0],
          [
            { id: "far", vector: [0, 1] },
            { id: "near", vector: [3, 0.1] },
            { id: "middle", vector: [1, 1] },
          ],
        ),
      ).toStrictEqual(["near", "middle", "far"]);
    });
  });

  describe(rankFunnel, () => {
    /** `a` wins the slice but not the full vector. */
    const query = [1, 0, 1];
    const candidates = [
      { id: "a", vector: [1, 0, -1] },
      { id: "b", vector: [1, 0.2, 1] },
      { id: "c", vector: [0, 1, 0] },
    ];

    it("re-ranks the slice's candidates on the full vector", () => {
      expect.hasAssertions();
      expect(
        rankFunnel(query, candidates, { candidates: 2, sliceDimensions: 2 }),
      ).toStrictEqual(["b", "a"]);
    });

    it("matches exact search when every candidate survives the slice", () => {
      expect.hasAssertions();
      expect(
        rankFunnel(query, candidates, { candidates: 3, sliceDimensions: 2 }),
      ).toStrictEqual(rankExact(query, candidates));
    });

    it("misses a sense the slice ranks below the candidate count", () => {
      expect.hasAssertions();
      expect(
        rankFunnel(query, candidates, { candidates: 1, sliceDimensions: 2 }),
      ).toStrictEqual(["a"]);
    });

    it("keeps the slice at 1024 dimensions and 100 candidates by default", () => {
      expect.hasAssertions();

      const wide = Array.from({ length: 150 }, (_, index) => ({
        id: `id${index}`,
        vector: [150 - index, 1],
      }));

      expect(rankFunnel([1, 0], wide)).toHaveLength(100);
    });
  });

  describe(scoreRankings, () => {
    it("scores recall at one, recall at ten and mean reciprocal rank", () => {
      expect.hasAssertions();

      const metrics = scoreRankings([
        { expected: ["x"], ranking: ["x", "y", "z"] },
        { expected: ["y"], ranking: ["x", "y", "z"] },
        { expected: ["q"], ranking: ["x", "y", "z"] },
      ]);

      expect(metrics.recallAtOne).toBeCloseTo(1 / 3);
      expect(metrics.recallAtTen).toBeCloseTo(2 / 3);
      expect(metrics.mrr).toBeCloseTo((1 + 0.5 + 0) / 3);
    });

    it("counts the first of several expected senses and leaves the top ten behind", () => {
      expect.hasAssertions();

      const ranking = Array.from({ length: 12 }, (_, index) => `id${index}`);
      const metrics = scoreRankings([{ expected: ["id11", "id10"], ranking }]);

      expect(metrics).toStrictEqual({
        mrr: 1 / 11,
        recallAtOne: 0,
        recallAtTen: 0,
      });
    });

    it("scores no queries as zero", () => {
      expect.hasAssertions();
      expect(scoreRankings([])).toStrictEqual({
        mrr: 0,
        recallAtOne: 0,
        recallAtTen: 0,
      });
    });
  });

  describe(judgeGate, () => {
    const good = { mrr: 0.818, recallAtOne: 0.742, recallAtTen: 0.948 };

    it("passes the benchmarked numbers and a funnel that matches exact search", () => {
      expect.hasAssertions();
      expect(judgeGate(good, good)).toStrictEqual({
        failures: [],
        passed: true,
      });
    });

    it("fails an MRR below 0.78", () => {
      expect.hasAssertions();

      const weak = { ...good, mrr: 0.77 };
      const gate = judgeGate(weak, weak);

      expect(gate.passed).toBe(false);
      expect(gate.failures).toHaveLength(2);
      expect(gate.failures[0]).toContain("Exact MRR 0.770");
    });

    it("fails a funnel trailing exact search by more than 0.01 and tolerates one that trails by less", () => {
      expect.hasAssertions();
      expect(judgeGate(good, { ...good, mrr: 0.8 }).failures).toStrictEqual([
        expect.stringContaining("trails exact 0.818 by more than 0.01"),
      ]);
      expect(judgeGate(good, { ...good, mrr: 0.81 }).passed).toBe(true);
    });
  });

  describe(buildQualitySample, () => {
    const lines = [
      entryLine("free", [
        {
          glosses: ["Without needing to pay."],
          synonyms: [{ word: "gratis" }],
        },
        { glosses: ["Not in bondage."], synonyms: [{ word: "gratis" }] },
        { glosses: ["Free."], synonyms: [{ word: "gratis" }] },
      ]),
      entryLine("gratis", [{ glosses: ["Free: without charge."] }]),
      entryLine(
        "gift",
        [{ glosses: ["Poison, in German, once a gift."] }],
        "de",
      ),
      entryLine("freed", [
        { form_of: [{}], glosses: ["Simple past of free."] },
      ]),
      entryLine("freer", [
        { glosses: ["Comparative form, alternative to more free."] },
      ]),
      "not json",
    ];

    it("keeps long enough glosses that describe a meaning, from English entries only", () => {
      expect.hasAssertions();

      const sample = buildQualitySample(lines, "test lexicon");

      expect(sample.source).toBe("test lexicon");
      expect(sample.senses.map(({ gloss }) => gloss)).toStrictEqual([
        "Without needing to pay.",
        "Not in bondage.",
        "Free: without charge.",
      ]);
    });

    it("asks for each sense that lists a synonym, expecting that synonym's senses and no other", () => {
      expect.hasAssertions();

      const sample = buildQualitySample(lines, "test lexicon");

      expect(sample.queries).toStrictEqual([
        { expected: ["s2"], id: "q0", senseId: "s0" },
        { expected: ["s2"], id: "q1", senseId: "s1" },
      ]);
    });

    it("deduplicates senses on word, part of speech and gloss", () => {
      expect.hasAssertions();
      expect(
        buildQualitySample([lines[1] ?? "", lines[1] ?? ""], "twice").senses,
      ).toHaveLength(1);
    });

    it("uses only the first four senses of an entry", () => {
      expect.hasAssertions();

      const senses = Array.from({ length: 6 }, (_, index) => ({
        glosses: [`A meaning number ${index} of the word.`],
      }));

      expect(
        buildQualitySample([entryLine("many", senses)], "many").senses,
      ).toHaveLength(4);
    });
  });
});
