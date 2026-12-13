import { describe, expect, it } from "vitest";

import {
  COMMENT_FAILURE_REASONS,
  DEFAULT_AFFIX_SHARE,
} from "./rank-candidates.constants";
import {
  checkCommentary,
  commentaryPrompt,
  interpretCommentary,
  rankComposed,
  settleCommentary,
} from "./rank-candidates.utilities";

import type {
  CandidatePart,
  ComposedCandidate,
} from "../compose-candidates-from-matches/compose-candidates-from-matches.types";
import type { RankedCandidate } from "./rank-candidates.types";

const OPTIONS = { affixShare: DEFAULT_AFFIX_SHARE };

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
    components: { semantic: 0.5 },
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
        const order = rankComposed([strongAffix, strongRoot], OPTIONS);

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

    describe("the score", () => {
      it("is the fit alone, whatever the sound or the members", () => {
        const [only] = rankComposed(
          [
            candidate("x", {
              parts: [part("root", 0.8)],
              phonotactics: { score: 1e-9, transcription: "/x/", unseen: 0 },
              productivity: 1000,
            }),
          ],
          OPTIONS,
        );

        expect(only?.score).toBeCloseTo(0.8);
        expect(only?.components).toStrictEqual({ semantic: only?.score });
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
