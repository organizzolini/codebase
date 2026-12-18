import { describe, expect, expectTypeOf, it } from "vitest";

import { DailyQuotaExhaustedError } from "@codebase/inference";

import {
  DIVERSITY_CAP,
  SYNTAX_APPROXIMATIONS,
  SYNTAX_CANDIDATE_KEYS,
  SYNTAX_FLAG_KEYS,
  SYNTAX_PART_KEYS,
  SYNTAX_REASON_MESSAGES,
  SYNTAX_RESULT_KEYS,
  SYNTAX_SCORE_KEYS,
} from "../../syntax.constants";

import {
  diversify,
  emptyResult,
  failureNote,
  hasQuotaCause,
  partsKeyOf,
  rankByReading,
  readingsOf,
  renderSyntax,
  selectShown,
  toCandidates,
} from "./select-shown.utilities";

import type {
  SyntaxCandidate,
  SyntaxCoinage,
  SyntaxFlags,
  SyntaxPart,
  SyntaxRanked,
  SyntaxReason,
  SyntaxResult,
  SyntaxScores,
  SyntaxStoredCoinage,
} from "../../syntax.types";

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

/** A ranked candidate, `un` plus `kind`, with fields to override. */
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
function resultWith(over: Partial<SyntaxResult> = {}): SyntaxResult {
  return {
    ...emptyResult(REQUEST, "none-left"),
    candidates: toCandidates([ranked()], {
      commented: [
        {
          candidate: 0,
          commentary: "Un negates *kind*.",
          form: "unkind",
          rationale: "Joins un and kind.",
        },
      ],
      failed: [],
      model: "model",
      outcome: "commented",
      requests: 1,
      version: "v1",
    }),
    composed: 3,
    eligible: 1,
    meaningJudged: true,
    model: "model",
    reason: null,
    version: "v1",
    ...over,
  };
}

describe("syntax utilities", () => {
  describe("the JSON key lists", () => {
    it("name every key of a result, a candidate, a part, the scores and the flags", () => {
      expectTypeOf<keyof SyntaxResult>().toEqualTypeOf<
        (typeof SYNTAX_RESULT_KEYS)[number]
      >();
      expectTypeOf<keyof SyntaxCandidate>().toEqualTypeOf<
        (typeof SYNTAX_CANDIDATE_KEYS)[number]
      >();
      expectTypeOf<keyof SyntaxPart>().toEqualTypeOf<
        (typeof SYNTAX_PART_KEYS)[number]
      >();
      expectTypeOf<keyof SyntaxScores>().toEqualTypeOf<
        (typeof SYNTAX_SCORE_KEYS)[number]
      >();
      expectTypeOf<keyof SyntaxFlags>().toEqualTypeOf<
        (typeof SYNTAX_FLAG_KEYS)[number]
      >();
      expectTypeOf<
        keyof typeof SYNTAX_REASON_MESSAGES
      >().toEqualTypeOf<SyntaxReason>();

      expect(SYNTAX_RESULT_KEYS).toHaveLength(14);
      expect(SYNTAX_CANDIDATE_KEYS).toHaveLength(12);
    });
  });

  describe(hasQuotaCause, () => {
    it("finds a spent quota as the error or anywhere down its causes", () => {
      const quota = new DailyQuotaExhaustedError(50);

      expect(hasQuotaCause(quota)).toBe(true);
      expect(hasQuotaCause(new Error("a", { cause: quota }))).toBe(true);
      expect(
        hasQuotaCause(
          new Error("a", { cause: new Error("b", { cause: quota }) }),
        ),
      ).toBe(true);
      expect(hasQuotaCause(new Error("a"))).toBe(false);
      expect(hasQuotaCause(new Error("a", { cause: "text" }))).toBe(false);
      expect(hasQuotaCause("text")).toBe(false);
    });
  });

  describe(diversify, () => {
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
      const top = diversify(readings, 5, keysOf);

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
        diversify(readings, 3, keysOf).map(({ base }) => base),
      ).toStrictEqual(["a", "b", "c"]);
      expect(
        diversify(
          [...readings, { affixSense: "er", base: "e" }],
          3,
          keysOf,
        ).map(({ base }) => base),
      ).toStrictEqual(["a", "b", "e"]);
    });

    it("fills from the skipped readings in rank order when it is short", () => {
      const readings = ["a", "b", "c", "d"].map((affixSense) => ({
        affixSense,
        base: "kind",
      }));

      expect(
        diversify(readings, 4, keysOf).map(({ affixSense }) => affixSense),
      ).toStrictEqual(["a", "b", "c", "d"]);
    });

    it("returns nothing for no readings", () => {
      expect(diversify([], 5, keysOf)).toStrictEqual([]);
    });
  });

  describe(partsKeyOf, () => {
    const forms = [
      { form: "un", id: "f1", kind: "prefix" },
      { form: "kind", id: "f2", kind: "root" },
    ];

    it("joins morpheme and applied sense ids in word order, the root without a sense", () => {
      const parts = ranked().candidate.parts.toReversed();

      expect(partsKeyOf(parts, forms)).toBe("f1:a1|f2:");
    });

    it("is undefined when a part's morpheme is not stored", () => {
      expect(
        partsKeyOf(ranked().candidate.parts, forms.slice(0, 1)),
      ).toBeUndefined();
    });
  });

  describe(readingsOf, () => {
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
        readingsOf(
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

      expect(readingsOf([spelled], [undefined], [])).toStrictEqual([
        { ...UNREAD, breaksSpelling: true, wordId: "w9" },
      ]);
    });
  });

  describe(rankByReading, () => {
    it("ranks by fit times the reading's score, ties by spelling, and renumbers from 1", () => {
      const first = ranked({ form: "kinder" });
      const second = ranked({ form: "fairer" });
      const third = ranked({ form: "wraper" });
      const order = rankByReading(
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
      const order = rankByReading(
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
        rankByReading(
          entries,
          entries.map(() => UNREAD),
        ).map(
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

  describe(selectShown, () => {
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

      expect(forms(selectShown(entries, request).shown)).toStrictEqual([
        "b",
        "d",
        "e",
      ]);
      expect(
        forms(
          selectShown(entries, { ...request, includeDictionary: true }).shown,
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
      const result = selectShown(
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
      const result = selectShown([...sameAffix, affixed("do", "re")], {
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

  describe(failureNote, () => {
    const note = { failed: "It failed", quota: "The quota is spent" };

    it("names the quota when it caused the failure", () => {
      expect(
        failureNote(
          note,
          new Error("a", { cause: new DailyQuotaExhaustedError(5) }),
        ),
      ).toBe("The quota is spent");
    });

    it("gives the message of the cause of a wrapped failure, or of the failure itself", () => {
      expect(
        failureNote(note, new Error("wrap", { cause: new Error("deep") })),
      ).toBe("It failed: deep");
      expect(failureNote(note, new Error("plain"))).toBe("It failed: plain");
      expect(failureNote(note, "text")).toBe("It failed: text");
    });
  });

  describe(emptyResult, () => {
    it("is an answer with nothing to show and the details given", () => {
      expect(
        emptyResult(REQUEST, "no-matches", {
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

  describe(toCandidates, () => {
    it("renumbers from 1, projects the parts, scores and flags and carries the commentary of its index", () => {
      const [first, second] = toCandidates(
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
      expect(toCandidates([ranked()], undefined)[0]).toMatchObject({
        commentary: null,
        commentaryFailure: null,
        rationale: null,
      });
    });
  });

  describe(renderSyntax, () => {
    describe("as JSON", () => {
      it("is pretty printed with every key in the documented order and no ANSI codes", () => {
        const text = renderSyntax(resultWith(), "json");
        const parsed = JSON.parse(text) as Record<string, unknown>;
        const candidate =
          (parsed["candidates"] as Record<string, unknown>[]).at(0) ?? {};
        const keysOf = (value: unknown): string[] =>
          Object.keys(value as object);

        expect(Object.keys(parsed)).toStrictEqual([...SYNTAX_RESULT_KEYS]);
        expect(keysOf(candidate)).toStrictEqual([...SYNTAX_CANDIDATE_KEYS]);
        expect(keysOf(candidate["scores"])).toStrictEqual([
          ...SYNTAX_SCORE_KEYS,
        ]);
        expect(keysOf(candidate["flags"])).toStrictEqual([...SYNTAX_FLAG_KEYS]);
        expect(keysOf((candidate["parts"] as unknown[]).at(0))).toStrictEqual([
          ...SYNTAX_PART_KEYS,
        ]);
        expect(text).toContain('\n  "description": "gentle *and* kind",');
        expect(text).not.toContain("\u001B");
      });

      it("has the same keys for an empty answer", () => {
        const parsed = JSON.parse(
          renderSyntax(emptyResult(REQUEST, "no-matches"), "json"),
        ) as Record<string, unknown>;

        expect(Object.keys(parsed)).toStrictEqual([...SYNTAX_RESULT_KEYS]);
        expect(parsed["candidates"]).toStrictEqual([]);
      });
    });

    describe("as Markdown", () => {
      const text = renderSyntax(resultWith(), "markdown");

      it("heads the answer with the escaped description and says what was asked and how it went", () => {
        expect(
          text.startsWith(String.raw`# Coinages for: gentle \*and\* kind`),
        ).toBe(true);
        expect(text).toContain("- Shown: 1 of 1\n");
        expect(text).toContain("- Existing words: kept and marked");
        expect(text).toContain(
          "- Meaning check: a model gave a verdict for the best fitting candidates only",
        );
        expect(text).toContain("- Commentary by: model (v1)");
      });

      it("lists a candidate with its parts, scores and the model's words, escaped", () => {
        expect(text).toContain("## 1. unkind (new coinage)");
        expect(text).toContain(
          String.raw`- Parts: **un** (prefix, 7 uses, similarity 0.50): not + **kind** (root, similarity 0.70): Gentle \<and\> caring.`,
        );
        expect(text).toContain("- Score: 0.61 (fit 0.65, reading 0.50)");
        expect(text).toContain("- Rationale: Joins un and kind.");
        expect(text).toContain(String.raw`- Commentary: Un negates \*kind\*.`);
      });

      it("says the meaning of an unattested candidate was not checked, and nothing of the kind for one that was", () => {
        const unchecked = renderSyntax(
          resultWith({
            candidates: toCandidates(
              [
                ranked({
                  flags: {
                    attested: false,
                    belowFloor: null,
                    blockedByMeaning: null,
                  },
                }),
              ],
              undefined,
            ),
          }),
          "markdown",
        );

        expect(unchecked).toContain(
          "meaning not checked against existing words",
        );
        expect(text).not.toContain("not checked");
      });

      it("labels only a lexicon word as an existing word, and a corpus-only form as a new coinage with its corpus count", () => {
        const corpusOnly = renderSyntax(
          resultWith({
            candidates: toCandidates(
              [
                ranked(
                  {
                    corpusOccurrences: 3,
                    flags: {
                      attested: true,
                      belowFloor: false,
                      blockedByMeaning: null,
                    },
                  },
                  { wordId: null },
                ),
              ],
              undefined,
            ),
          }),
          "markdown",
        );

        expect(corpusOnly).toContain("## 1. unkind (new coinage)");
        expect(corpusOnly).not.toContain("existing word)");
        expect(corpusOnly).toContain("- Flags: 3 corpus occurrences");
        expect(corpusOnly).toContain(
          "meaning not checked against existing words",
        );
      });

      it("marks an existing word and flags its occupants, corpus count, new sense and a reading not stored", () => {
        const shown = toCandidates(
          [
            ranked(
              {
                corpusOccurrences: 12,
                flags: {
                  attested: true,
                  belowFloor: true,
                  blockedByMeaning: null,
                },
                occupants: [
                  { partOfSpeech: "adj", wordId: "w1" },
                  { partOfSpeech: "noun", wordId: "w2" },
                ],
              },
              { newSense: true, partOfSpeechMatches: null, wordId: "w1" },
            ),
          ],
          {
            commented: [],
            failed: [{ candidate: 0, reason: "The reply gave nothing" }],
            model: "m",
            outcome: "commented",
            requests: 1,
            version: null,
          },
        );
        const flagged = renderSyntax(
          resultWith({ candidates: shown, version: null }),
          "markdown",
        );

        expect(flagged).toContain("## 1. unkind (existing word)");
        expect(flagged).toContain(
          "- Flags: 2 dictionary entries spell it; 12 corpus occurrences; an existing word with a new sense; no stored reading, so its score is the unjudged one",
        );
        expect(flagged).toContain("- No commentary: The reply gave nothing");
        expect(flagged).toContain("- Commentary by: model\n");
      });

      it("says when the limit left candidates out, when existing words are hidden and when meaning was not checked", () => {
        const cut = renderSyntax(
          resultWith({
            eligible: 4,
            includeDictionary: false,
            meaningJudged: false,
            truncated: true,
          }),
          "markdown",
        );

        expect(cut).toContain("- Shown: 1 of 4, the limit left some out");
        expect(cut).toContain(
          "- Existing words: hidden unless they hold a new sense",
        );
        expect(cut).toContain("- Meaning check: no verdict for any candidate");
      });

      it("lists the notes and the candidates dropped for another word's meaning", () => {
        const noted = renderSyntax(
          resultWith({ blocked: ["unnew", "fa*r"], notes: ["No *quota*."] }),
          "markdown",
        );

        expect(noted).toContain(String.raw`- Note: No \*quota\*.`);
        expect(noted).toContain(
          String.raw`- Dropped, since another word already carries the meaning: unnew, fa\*r`,
        );
      });

      it("gives the reason, with no shown line, when there is nothing to show", () => {
        const none = renderSyntax(
          emptyResult(REQUEST, "no-embeddings"),
          "markdown",
        );

        expect(none).toContain(SYNTAX_REASON_MESSAGES["no-embeddings"]);
        expect(none).not.toContain("- Shown:");
        expect(none).not.toContain("## 1.");
      });

      it("always states the approximations", () => {
        for (const line of SYNTAX_APPROXIMATIONS) {
          expect(text).toContain(`- ${line}`);
        }

        expect(text).toContain(
          "- An affix is applied through its heaviest induced sense, shown beside it, while its similarity is that of the nearest dictionary entry to the description.",
        );
        expect(text).toContain("## About these scores");
      });
    });
  });
});
