import { describe, expect, it } from "vitest";

import { DailyQuotaExhaustedError } from "@codebase/inference";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { DIVERSITY_CAP } from "../../syntax.constants";

import { SelectShownService } from "./select-shown.service";

import type {
  SyntaxCoinage,
  SyntaxRanked,
  SyntaxStoredCoinage,
} from "../../syntax.types";

const service = new SelectShownService();

/** A reading no survey stored: the defaults a result without one has. */
const UNREAD: SyntaxCoinage = {
  breaksSpelling: false,
  newSense: false,
  partOfSpeechMatches: null,
  score: 0.5,
  wordId: null,
};

const REQUEST = {
  description: "gentle *and* kind",
  includeDictionary: true,
  language: "en",
  limit: 5,
};

function ranked(
  over: Partial<SyntaxRanked["candidate"]> = {},
  reading: Partial<SyntaxCoinage> = {},
): SyntaxRanked {
  return {
    candidate: {
      corpusOccurrences: null,
      fit: 0.6,
      flags: { attested: false, belowFloor: false, blockedByMeaning: false },
      form: "unkind",
      meaning: null,
      occupants: [],
      parts: [
        {
          appliedSenseId: "a1",
          definition: "not",
          form: "un",
          gloss: "Not.",
          kind: "prefix",
          matchedSenseId: "s1",
          memberCount: 7,
          morphemeId: "m1",
          position: 0,
          similarity: 0.5,
        },
        {
          appliedSenseId: null,
          definition: null,
          form: "kind",
          gloss: "Gentle <and> caring.",
          kind: "root",
          matchedSenseId: "s2",
          memberCount: null,
          morphemeId: "m2",
          position: 1,
          similarity: 0.7,
        },
      ],
      phonotactics: { score: 0.2, transcription: "/x/", unseen: 0 },
      productivity: 7,
      reasons: [],
      ...over,
    },
    components: { semantic: 0.65 },
    rank: 4,
    reading: { ...UNREAD, partOfSpeechMatches: true, ...reading },
    score: 0.61,
  };
}

/** A result with one fully described candidate. */

describe(SelectShownService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SelectShownService);

    expect(instance).toBeInstanceOf(SelectShownService);
  });

  describe("matchNotes, verdictNotes, rankAndSelect and isPlainExistingWord", () => {
    it("formats match and verdict notes and identifies plain existing words", () => {
      expect(service.matchNotes({ affixes: [], roots: [] }, 1)).toHaveLength(3);
      expect(service.verdictNotes([])).toStrictEqual([]);
      expect(
        service.verdictNotes([
          {
            flags: {
              attested: false,
              belowFloor: false,
              blockedByMeaning: null,
            },
            meaning: {
              description: "not kind",
              nearestSimilarity: 0.9,
              neighbors: [
                {
                  gloss: "Cruel.",
                  lemma: "cruel",
                  partOfSpeech: "adj",
                  senseId: "s1",
                  similarity: 0.9,
                },
              ],
            },
          },
        ]),
      ).toHaveLength(1);
      expect(
        service.isPlainExistingWord({ newSense: false, wordId: "w1" }),
      ).toBe(true);
      expect(
        service.isPlainExistingWord({ newSense: true, wordId: "w1" }),
      ).toBe(false);
      expect(
        service.isPlainExistingWord({ newSense: false, wordId: null }),
      ).toBe(false);
      expect(
        service.rankAndSelect([], [], { includeDictionary: false, limit: 5 }),
      ).toStrictEqual({ blocked: [], eligible: [], shown: [] });
    });
  });

  describe("hasQuotaCause", () => {
    it("finds a spent quota as the error or anywhere down its causes", () => {
      const quota = new DailyQuotaExhaustedError(50);

      expect(service.hasQuotaCause(quota)).toBe(true);
      expect(service.hasQuotaCause(new Error("a", { cause: quota }))).toBe(
        true,
      );
      expect(
        service.hasQuotaCause(
          new Error("a", { cause: new Error("b", { cause: quota }) }),
        ),
      ).toBe(true);
      expect(service.hasQuotaCause(new Error("a"))).toBe(false);
      expect(service.hasQuotaCause(new Error("a", { cause: "text" }))).toBe(
        false,
      );
      expect(service.hasQuotaCause("text")).toBe(false);
    });
  });

  describe("diversify", () => {
    /** A base with the affix sense applied to it. */
    interface Reading {
      readonly affixSense: string;
      readonly base: string;
    }

    const keysOf = ({ affixSense, base }: Reading): string[] => [
      `base:${base}`,
      `sense:${affixSense}`,
    ];

    it("keeps at most the cap of one base among the top five of ten readings of it", () => {
      const readings = [
        ...Array.from({ length: 10 }, (_, index) => ({
          affixSense: `s${String(index)}`,
          base: "kind",
        })),
        { affixSense: "t0", base: "fair" },
        { affixSense: "t1", base: "wrap" },
        { affixSense: "t2", base: "new" },
      ];
      const top = service.diversify(readings, 5, keysOf);

      expect(top).toHaveLength(5);
      expect(top.filter(({ base }) => base === "kind")).toHaveLength(
        DIVERSITY_CAP,
      );
      expect(top.map(({ affixSense }) => affixSense)).toStrictEqual([
        "s0",
        "s1",
        "t0",
        "t1",
        "t2",
      ]);
    });

    it("keeps at most the cap of one affix sense", () => {
      const readings = ["a", "b", "c", "d"].map((base) => ({
        affixSense: "un",
        base,
      }));

      expect(
        service.diversify(readings, 3, keysOf).map(({ base }) => base),
      ).toStrictEqual(["a", "b", "c"]);
      expect(
        service
          .diversify([...readings, { affixSense: "er", base: "e" }], 3, keysOf)
          .map(({ base }) => base),
      ).toStrictEqual(["a", "b", "e"]);
    });

    it("fills from the skipped readings in rank order when it is short", () => {
      const readings = ["a", "b", "c", "d"].map((affixSense) => ({
        affixSense,
        base: "kind",
      }));

      expect(
        service
          .diversify(readings, 4, keysOf)
          .map(({ affixSense }) => affixSense),
      ).toStrictEqual(["a", "b", "c", "d"]);
    });

    it("returns nothing for no readings", () => {
      expect(service.diversify([], 5, keysOf)).toStrictEqual([]);
    });
  });

  describe("partsKeyOf", () => {
    const forms = [
      { form: "un", id: "f1", kind: "prefix" },
      { form: "kind", id: "f2", kind: "root" },
    ];

    it("joins morpheme and applied sense ids in word order, the root without a sense", () => {
      const parts = ranked().candidate.parts.toReversed();

      expect(service.partsKeyOf(parts, forms)).toBe("f1:a1|f2:");
    });

    it("is undefined when a part's morpheme is not stored", () => {
      expect(
        service.partsKeyOf(ranked().candidate.parts, forms.slice(0, 1)),
      ).toBeUndefined();
    });
  });

  describe("readingsOf", () => {
    const stored = (
      score: number,
      over: Partial<SyntaxCoinage> & { form?: string } = {},
    ): SyntaxStoredCoinage => ({
      ...UNREAD,
      form: "unkind",
      partsKey: "f1:a1|f2:",
      score,
      ...over,
    });

    it("takes the best scoring stored reading of the form and parts, else the unread defaults", () => {
      const { candidate } = ranked();
      const other = ranked({ form: "unfair" }).candidate;

      expect(
        service.readingsOf(
          [candidate, other],
          ["f1:a1|f2:", undefined],
          [
            stored(0.3),
            stored(0.8, { newSense: true }),
            stored(0.9, { form: "x" }),
          ],
        ),
      ).toStrictEqual([{ ...UNREAD, newSense: true, score: 0.8 }, UNREAD]);
    });

    it("reads spelling and an occupant's word off a form with no stored reading", () => {
      const spelled = ranked({
        form: "aaa",
        occupants: [{ partOfSpeech: "adj", wordId: "w9" }],
      }).candidate;

      expect(service.readingsOf([spelled], [undefined], [])).toStrictEqual([
        { ...UNREAD, breaksSpelling: true, wordId: "w9" },
      ]);
    });
  });

  describe("rankByReading", () => {
    it("ranks by fit times the reading's score, ties by spelling, and renumbers from 1", () => {
      const first = ranked({ form: "kinder" });
      const second = ranked({ form: "fairer" });
      const third = ranked({ form: "wraper" });
      const order = service.rankByReading(
        [first, second, third],
        [{ ...UNREAD, score: 0.2 }, UNREAD, UNREAD],
      );

      expect(order.map(({ candidate }) => candidate.form)).toStrictEqual([
        "fairer",
        "wraper",
        "kinder",
      ]);
      expect(order.map(({ rank }) => rank)).toStrictEqual([1, 2, 3]);
      expect(order.map(({ score }) => score)).toStrictEqual([
        0.65 * 0.5,
        0.65 * 0.5,
        0.65 * 0.2,
      ]);
    });

    it("gives a candidate no reading covers the unread default", () => {
      const order = service.rankByReading(
        [ranked({ form: "kinder" }), ranked({ form: "fairer" })],
        [{ ...UNREAD, score: 0.2 }],
      );

      expect(order.map(({ candidate }) => candidate.form)).toStrictEqual([
        "fairer",
        "kinder",
      ]);
      expect(order.map(({ score }) => score)).toStrictEqual([
        0.65 * 0.5,
        0.65 * 0.2,
      ]);
    });

    it("breaks a tie by spelling in either order, then by fewer parts", () => {
      const order = (entries: SyntaxRanked[]): string[] =>
        service
          .rankByReading(
            entries,
            entries.map(() => UNREAD),
          )
          .map(
            ({ candidate }) =>
              `${candidate.form}/${String(candidate.parts.length)}`,
          );
      const short = ranked({
        form: "fairer",
        parts: ranked().candidate.parts.slice(0, 1),
      });

      expect(
        order([ranked({ form: "wraper" }), ranked({ form: "fairer" })]),
      ).toStrictEqual(["fairer/2", "wraper/2"]);
      expect(
        order([ranked({ form: "fairer" }), ranked({ form: "wraper" })]),
      ).toStrictEqual(["fairer/2", "wraper/2"]);
      expect(order([ranked({ form: "fairer" }), short])).toStrictEqual([
        "fairer/1",
        "fairer/2",
      ]);
      expect(
        order([ranked({ form: "fairer" }), ranked({ form: "fairer" })]),
      ).toStrictEqual(["fairer/2", "fairer/2"]);
    });
  });

  describe("selectShown", () => {
    const request = { includeDictionary: false, limit: 5 };

    it("hides a reading that breaks spelling or is a plain existing word, which a new sense or the dictionary keeps; a corpus-only form is not an existing word", () => {
      const entries = [
        ranked({ form: "a" }, { breaksSpelling: true }),
        ranked({
          flags: { attested: true, belowFloor: false, blockedByMeaning: false },
          form: "b",
        }),
        ranked({ form: "c" }, { wordId: "w1" }),
        ranked({ form: "d" }, { newSense: true, wordId: "w2" }),
        ranked({ form: "e" }),
      ];
      const forms = (shown: SyntaxRanked[]): string[] =>
        shown.map(({ candidate }) => candidate.form);

      expect(forms(service.selectShown(entries, request).shown)).toStrictEqual([
        "b",
        "d",
        "e",
      ]);
      expect(
        forms(
          service.selectShown(entries, { ...request, includeDictionary: true })
            .shown,
        ),
      ).toStrictEqual(["b", "c", "d", "e"]);
    });

    it("names the blocked, counts the eligible before the limit and varies by base and affix sense", () => {
      const entry = (
        form: string,
        base: string,
        sense: string,
        blocked = false,
      ): SyntaxRanked => {
        const { candidate } = ranked();

        return ranked({
          flags: { ...candidate.flags, blockedByMeaning: blocked },
          form,
          parts: candidate.parts.map((part) =>
            part.kind === "root"
              ? { ...part, morphemeId: base }
              : { ...part, appliedSenseId: sense },
          ),
        });
      };
      const result = service.selectShown(
        [
          entry("unkind", "kind", "s1"),
          entry("unkinder", "kind", "s2"),
          entry("unkindest", "kind", "s3"),
          entry("unfair", "fair", "s1"),
          entry("unnew", "new", "s4", true),
        ],
        { includeDictionary: false, limit: 3 },
      );

      expect(result.blocked).toStrictEqual(["unnew"]);
      expect(result.eligible).toHaveLength(4);
      expect(result.shown.map(({ candidate }) => candidate.form)).toStrictEqual(
        ["unkind", "unkinder", "unfair"],
      );
    });

    it("varies an affix with no applied sense by its own morpheme", () => {
      const affixed = (base: string, affix: string): SyntaxRanked => {
        const { candidate } = ranked();

        return ranked({
          form: `${affix}${base}`,
          parts: candidate.parts.map((part) =>
            part.kind === "root"
              ? { ...part, morphemeId: base }
              : { ...part, appliedSenseId: null, morphemeId: affix },
          ),
        });
      };
      const sameAffix = Array.from({ length: DIVERSITY_CAP + 1 }, (_, index) =>
        affixed(`base${String(index)}`, "un"),
      );
      const result = service.selectShown([...sameAffix, affixed("do", "re")], {
        includeDictionary: false,
        limit: DIVERSITY_CAP + 1,
      });

      expect(result.shown.map(({ candidate }) => candidate.form)).toStrictEqual(
        [
          ...sameAffix
            .slice(0, DIVERSITY_CAP)
            .map(({ candidate }) => candidate.form),
          "redo",
        ],
      );
    });
  });

  describe("failureNote", () => {
    const note = { failed: "It failed", quota: "The quota is spent" };

    it("names the quota when it caused the failure", () => {
      expect(
        service.failureNote(
          note,
          new Error("a", { cause: new DailyQuotaExhaustedError(5) }),
        ),
      ).toBe("The quota is spent");
    });

    it("gives the message of the cause of a wrapped failure, or of the failure itself", () => {
      expect(
        service.failureNote(
          note,
          new Error("wrap", { cause: new Error("deep") }),
        ),
      ).toBe("It failed: deep");
      expect(service.failureNote(note, new Error("plain"))).toBe(
        "It failed: plain",
      );
      expect(service.failureNote(note, "text")).toBe("It failed: text");
    });
  });

  describe("emptyResult", () => {
    it("is an answer with nothing to show and the details given", () => {
      expect(
        service.emptyResult(REQUEST, "no-matches", {
          notes: ["n"],
          quotaExhausted: true,
        }),
      ).toStrictEqual({
        blocked: [],
        candidates: [],
        composed: 0,
        description: "gentle *and* kind",
        eligible: 0,
        includeDictionary: true,
        language: "en",
        meaningJudged: false,
        model: null,
        notes: ["n"],
        quotaExhausted: true,
        reason: "no-matches",
        truncated: false,
        version: null,
      });
    });
  });

  describe("toCandidates", () => {
    it("renumbers from 1, projects the parts, scores and flags and carries the commentary of its index", () => {
      const [first, second] = service.toCandidates(
        [ranked(), ranked({ form: "kinder" })],
        {
          commented: [
            {
              candidate: 1,
              commentary: "C.",
              form: "kinder",
              rationale: "R.",
            },
          ],
          failed: [{ candidate: 0, reason: "nothing came back" }],
          model: "m",
          outcome: "commented",
          requests: 1,
          version: "v",
        },
      );

      expect(first).toMatchObject({
        attested: false,
        commentary: null,
        commentaryFailure: "nothing came back",
        flags: {
          blockedByMeaning: false,
          breaksSpelling: false,
          newSense: false,
          partOfSpeechMatches: true,
        },
        form: "unkind",
        rank: 1,
        rationale: null,
        scores: { combined: 0.61, fit: 0.65, score: 0.5 },
        wordId: null,
      });
      expect(first?.parts[0]).toStrictEqual({
        definition: "not",
        form: "un",
        gloss: "Not.",
        kind: "prefix",
        memberCount: 7,
        similarity: 0.5,
      });
      expect(second).toMatchObject({
        commentary: "C.",
        commentaryFailure: null,
        form: "kinder",
        rank: 2,
        rationale: "R.",
      });
    });

    it("carries no commentary when none was written", () => {
      expect(service.toCandidates([ranked()], undefined)[0]).toMatchObject({
        commentary: null,
        commentaryFailure: null,
        rationale: null,
      });
    });
  });
});
