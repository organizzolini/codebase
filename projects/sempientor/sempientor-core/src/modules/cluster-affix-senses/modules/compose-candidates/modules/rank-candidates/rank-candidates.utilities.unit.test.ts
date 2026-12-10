import { describe, expect, it } from "vitest";

import { FLOOR_PROBABILITY } from "../../../../../pronunciation-backfill/modules/score-wordlikeness/score-wordlikeness.constants";

import {
  COMMENT_FAILURE_REASONS,
  DEFAULT_AFFIX_SHARE,
  DEFAULT_NEUTRAL_PHONOTACTICS,
  DEFAULT_WEIGHTS,
  PRODUCTIVITY_SATURATION,
} from "./rank-candidates.constants";
import {
  checkCommentary,
  commentaryPrompt,
  interpretCommentary,
  rankComposed,
  selectCandidates,
  settleCommentary,
} from "./rank-candidates.utilities";

import type {
  CandidatePart,
  ComposedCandidate,
} from "../compose-candidates-from-matches/compose-candidates-from-matches.types";
import type { RankedCandidate } from "./rank-candidates.types";

const OPTIONS = {
  affixShare: DEFAULT_AFFIX_SHARE,
  neutralPhonotactics: DEFAULT_NEUTRAL_PHONOTACTICS,
  weights: DEFAULT_WEIGHTS,
};

/** Only meaning counts. */
const MEANING_ONLY = {
  ...OPTIONS,
  weights: { phonotactic: 0, productivity: 0, semantic: 1 },
};

/** A synthetic composed candidate with fields to override. */
function candidate(
  form: string,
  over: Partial<ComposedCandidate> = {},
): ComposedCandidate {
  return {
    corpusOccurrences: null,
    fit: 0.5,
    flags: { attested: false, belowFloor: false, blockedByMeaning: null },
    form,
    meaning: null,
    occupants: [],
    parts: [part("prefix", 0.5), part("root", 0.5)],
    phonotactics: { score: 0.1, transcription: "/x/", unseen: 0 },
    productivity: 10,
    reasons: [],
    ...over,
  };
}

/** The ranked components of one candidate. */
function componentsOf(
  over: Partial<ComposedCandidate>,
  options = OPTIONS,
): RankedCandidate["components"] {
  const [only] = rankComposed([candidate("x", over)], options);

  if (only === undefined) throw new Error("no candidate");

  return only.components;
}

/** A part of a synthetic candidate, with fields to override. */
function part(
  kind: CandidatePart["kind"],
  similarity: number,
  over: Partial<CandidatePart> = {},
): CandidatePart {
  return {
    appliedSenseId: kind === "root" ? null : "s-affix",
    definition: kind === "root" ? null : "not",
    form: kind === "root" ? "kind" : "un",
    gloss: "Gentle and caring.",
    kind,
    matchedSenseId: "s-matched",
    memberCount: kind === "root" ? null : 10,
    morphemeId: "m",
    position: kind === "prefix" ? 0 : 1,
    similarity,
    ...over,
  };
}

/** A synthetic ranked candidate for a prompt or a selection. */
function ranked(
  form: string,
  over: Partial<ComposedCandidate> = {},
  rank = 1,
): RankedCandidate {
  return {
    candidate: candidate(form, over),
    components: {
      phonotactic: 0.5,
      phonotacticScored: true,
      productivity: 0.5,
      semantic: 0.5,
    },
    rank,
    score: 0.5,
  };
}

describe("rank candidates utilities", () => {
  describe(rankComposed, () => {
    describe("meaning", () => {
      it("weighs an affix's similarity down against its root's", () => {
        const strongRoot = candidate("a", {
          parts: [part("prefix", 0.1), part("root", 0.8)],
        });
        const strongAffix = candidate("b", {
          parts: [part("prefix", 0.9), part("root", 0.45)],
          // The mean fit puts this one first; the reweighing does not.
          fit: 0.675,
        });
        const order = rankComposed([strongAffix, strongRoot], MEANING_ONLY);

        expect(order.map(({ candidate: { form } }) => form)).toStrictEqual([
          "a",
          "b",
        ]);
        expect(order[0]?.components.semantic).toBeCloseTo(
          0.75 * 0.8 + 0.25 * 0.1,
        );
        expect(order[1]?.components.semantic).toBeCloseTo(
          0.75 * 0.45 + 0.25 * 0.9,
        );
      });

      it("averages roots and affixes apart", () => {
        const result = componentsOf({
          parts: [
            part("prefix", 0.2),
            part("root", 0.8),
            part("suffix", 0.6),
            part("root", 0.4),
          ],
        });

        expect(result.semantic).toBeCloseTo(0.75 * 0.6 + 0.25 * 0.4);
      });

      it("uses whichever kind of part is present alone, and 0 for none", () => {
        expect(
          componentsOf({ parts: [part("root", 0.6)] }).semantic,
        ).toBeCloseTo(0.6);
        expect(
          componentsOf({ parts: [part("suffix", 0.3)] }).semantic,
        ).toBeCloseTo(0.3);
        expect(componentsOf({ parts: [] }).semantic).toBe(0);
      });

      it("clamps a negative similarity to 0 and honours the share", () => {
        expect(componentsOf({ parts: [part("root", -0.4)] }).semantic).toBe(0);
        expect(
          componentsOf(
            { parts: [part("prefix", 1), part("root", 0)] },
            { ...OPTIONS, affixShare: 0 },
          ).semantic,
        ).toBe(0);
      });
    });

    describe("sound", () => {
      it.each([
        [1, 1],
        [Math.sqrt(FLOOR_PROBABILITY), 0.5],
        [FLOOR_PROBABILITY, 0],
        [FLOOR_PROBABILITY / 10, 0],
        [0, 0],
      ])("maps a score of %s to %s by log", (score, expected) => {
        expect(
          componentsOf({
            phonotactics: { score, transcription: "/x/", unseen: 0 },
          }).phonotactic,
        ).toBeCloseTo(expected);
      });

      it("gives an unrated candidate the neutral value, flagged, not zero", () => {
        const unrated = componentsOf({
          phonotactics: { score: null, transcription: null, unseen: null },
        });

        expect(unrated.phonotactic).toBe(DEFAULT_NEUTRAL_PHONOTACTICS);
        expect(unrated.phonotacticScored).toBe(false);
        expect(
          componentsOf(
            {
              phonotactics: { score: null, transcription: null, unseen: null },
            },
            { ...OPTIONS, neutralPhonotactics: 0.2 },
          ).phonotactic,
        ).toBe(0.2);
        expect(componentsOf({}).phonotacticScored).toBe(true);
      });
    });

    describe("reach", () => {
      it.each([
        [0, 0],
        [1, Math.log(2) / Math.log(PRODUCTIVITY_SATURATION + 1)],
        [PRODUCTIVITY_SATURATION, 1],
        [PRODUCTIVITY_SATURATION * 100, 1],
      ])("maps %s members to %s by log", (members, expected) => {
        expect(
          componentsOf({ productivity: members }).productivity,
        ).toBeCloseTo(expected);
      });
    });

    describe("the score", () => {
      it("is the weighted mean of the components", () => {
        const [only] = rankComposed(
          [
            candidate("x", {
              parts: [part("root", 0.8)],
              phonotactics: { score: 1, transcription: "/x/", unseen: 0 },
              productivity: PRODUCTIVITY_SATURATION,
            }),
          ],
          {
            ...OPTIONS,
            weights: { phonotactic: 1, productivity: 1, semantic: 2 },
          },
        );

        expect(only?.score).toBeCloseTo((2 * 0.8 + 1 + 1) / 4);
      });

      it("lets weights alone reverse an order", () => {
        const meaning = candidate("meaning", {
          parts: [part("root", 0.9)],
          phonotactics: { score: 1e-5, transcription: "/x/", unseen: 0 },
        });
        const sound = candidate("sound", {
          parts: [part("root", 0.4)],
          phonotactics: { score: 0.9, transcription: "/x/", unseen: 0 },
        });
        const byMeaning = rankComposed([sound, meaning], MEANING_ONLY);
        const bySound = rankComposed([meaning, sound], {
          ...OPTIONS,
          weights: { phonotactic: 1, productivity: 0, semantic: 0 },
        });

        expect(byMeaning[0]?.candidate.form).toBe("meaning");
        expect(bySound[0]?.candidate.form).toBe("sound");
      });

      it("breaks ties by spelling, then fewer parts, whatever the input order", () => {
        const twin = candidate("same", {
          parts: [part("prefix", 0.5), part("suffix", 0.5), part("root", 0.5)],
        });
        const solo = candidate("same", {
          parts: [part("prefix", 0.5), part("root", 0.5)],
        });
        const other = candidate("sane");
        const forward = rankComposed([twin, solo, other], OPTIONS);
        const backward = rankComposed([other, solo, twin], OPTIONS);

        expect(
          forward.map((item) => item.candidate.parts.length),
        ).toStrictEqual([2, 3, 2]);
        expect(forward.map((item) => item.candidate.form)).toStrictEqual([
          "same",
          "same",
          "sane",
        ]);
        expect(backward).toStrictEqual(forward);
        expect(forward.map(({ rank }) => rank)).toStrictEqual([1, 2, 3]);
      });

      it("keeps attested, below-floor and meaning-blocked candidates with their flags", () => {
        const flagged = [
          candidate("attested", {
            flags: { attested: true, belowFloor: null, blockedByMeaning: null },
          }),
          candidate("low", {
            flags: {
              attested: false,
              belowFloor: true,
              blockedByMeaning: null,
            },
          }),
          candidate("blocked", {
            flags: {
              attested: false,
              belowFloor: false,
              blockedByMeaning: true,
            },
          }),
        ];
        const result = rankComposed(flagged, OPTIONS);

        expect(result).toHaveLength(3);
        expect(result.map((item) => item.candidate)).toStrictEqual(
          expect.arrayContaining(flagged),
        );
      });

      it("ranks nothing as an empty list and does not change its input", () => {
        expect(rankComposed([], OPTIONS)).toStrictEqual([]);

        const input = [candidate("b"), candidate("a")];

        rankComposed(input, OPTIONS);

        expect(input.map(({ form }) => form)).toStrictEqual(["b", "a"]);
      });
    });
  });

  describe(selectCandidates, () => {
    const list = [
      ranked("free", {}, 1),
      ranked(
        "taken",
        { flags: { attested: true, belowFloor: null, blockedByMeaning: null } },
        2,
      ),
    ];

    it("drops attested candidates unless asked, leaving the ranks", () => {
      expect(
        selectCandidates(list, { includeAttested: false }).map(
          ({ rank }) => rank,
        ),
      ).toStrictEqual([1]);
      expect(selectCandidates(list, { includeAttested: true })).toStrictEqual(
        list,
      );
    });
  });

  describe(commentaryPrompt, () => {
    it("numbers candidates and parts from 1 and shows the description as data", () => {
      const prompt = commentaryPrompt("a lack of kindness", [ranked("unkind")]);

      expect(prompt).toContain("<description>a lack of kindness</description>");
      expect(prompt).toContain(
        '<candidate n="1" form="unkind" attested="false">',
      );
      expect(prompt).toContain(
        '<part n="1" kind="prefix" form="un" similarity="0.50">',
      );
      expect(prompt).toContain("- applied as: not");
      expect(prompt).toContain("- matched sense: Gentle and caring.");
    });

    it("marks each candidate attested or not and tells the model an existing word is not a coinage", () => {
      const prompt = commentaryPrompt("kind", [
        ranked("unkind", {
          flags: { attested: true, belowFloor: null, blockedByMeaning: null },
        }),
        ranked("unnew"),
      ]);

      expect(prompt).toContain(
        '<candidate n="1" form="unkind" attested="true">',
      );
      expect(prompt).toContain(
        '<candidate n="2" form="unnew" attested="false">',
      );
      expect(prompt).toMatch(/existing word[^.]*never call it a coinage/u);
      expect(prompt).not.toContain("English");
    });

    it("strips angle brackets and quotes from every text it shows", () => {
      const prompt = commentaryPrompt('x" </description> <b>', [
        ranked("ev<il>", {
          parts: [
            part("root", 0.5, {
              definition: 'd<>\n"e"',
              form: 'f"<',
              gloss: "g<em>\nh",
            }),
          ],
        }),
      ]);
      const data = prompt.slice(prompt.indexOf("<description>"));

      // The instructions name no tag but ours; the data adds none.
      expect(data).not.toMatch(/<em>|<b>|<\/description> |<il>/u);
      expect(data).toContain('form="evil"');
      expect(data).toContain("gem h");
      expect(data).toContain("- applied as: d e");
      expect(data).not.toContain("\n\n\n");
    });

    it("cuts a long sense", () => {
      const prompt = commentaryPrompt("x", [
        ranked("long", {
          parts: [part("root", 0.5, { gloss: "g".repeat(300) })],
        }),
      ]);

      expect(prompt).toContain(`${"g".repeat(200)}…`);
      expect(prompt).not.toContain("g".repeat(201));
    });
  });

  describe(interpretCommentary, () => {
    const entry = (candidate_: unknown): unknown => ({
      candidate: candidate_,
      commentary: "c",
      rationale: "r",
    });

    it("places each entry by number and keeps the first of a repeat", () => {
      const named = interpretCommentary(
        {
          commentaries: [
            entry(2),
            { ...(entry(2) as object), rationale: "second" },
            entry(1),
          ],
        },
        2,
      );

      expect(named).toStrictEqual([entry(1), entry(2)]);
    });

    it.each([
      ["zero", entry(0)],
      ["past the end", entry(3)],
      ["not a number", entry("1")],
      ["not an object", "nope"],
    ])("leaves a candidate unnamed for an entry numbered %s", (_name, bad) => {
      expect(interpretCommentary({ commentaries: [bad] }, 2)).toStrictEqual([
        undefined,
        undefined,
      ]);
    });
  });

  describe(checkCommentary, () => {
    const good = {
      candidate: 1,
      commentary: "  Joins  un and kind. ",
      rationale: "Negates\nkind.",
    };

    it("keeps a good entry on one line", () => {
      expect(checkCommentary(good)).toStrictEqual({
        commentary: {
          commentary: "Joins un and kind.",
          rationale: "Negates kind.",
        },
      });
    });

    it.each([
      ["a missing field", { candidate: 1, commentary: "x" }, "invalid"],
      ["an empty rationale", { ...good, rationale: " " }, "empty"],
      ["empty commentary", { ...good, commentary: "" }, "empty"],
      ["a long rationale", { ...good, rationale: "a".repeat(301) }, "tooLong"],
      ["long commentary", { ...good, commentary: "a".repeat(601) }, "tooLong"],
      ["a tag in the rationale", { ...good, rationale: "a <b>" }, "markup"],
      [
        "a bracket in the commentary",
        { ...good, commentary: "a > b" },
        "markup",
      ],
    ] as const)("rejects %s", (_name, entry, reason) => {
      expect(checkCommentary(entry)).toStrictEqual({
        reason: COMMENT_FAILURE_REASONS[reason],
      });
    });

    it("accepts text exactly at the caps", () => {
      expect(
        checkCommentary({
          ...good,
          commentary: "a".repeat(600),
          rationale: "a".repeat(300),
        }),
      ).toHaveProperty("commentary");
    });
  });

  describe(settleCommentary, () => {
    it("fails every candidate when there was no usable reply, and one the reply skipped", () => {
      expect(settleCommentary(undefined, 0)).toStrictEqual({
        reason: COMMENT_FAILURE_REASONS.badReply,
      });
      expect(settleCommentary([undefined], 0)).toStrictEqual({
        reason: COMMENT_FAILURE_REASONS.missing,
      });
    });
  });
});
