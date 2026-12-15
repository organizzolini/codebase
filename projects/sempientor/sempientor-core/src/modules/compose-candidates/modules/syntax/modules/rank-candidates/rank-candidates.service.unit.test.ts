import { createMock } from "@golevelup/ts-vitest";
import { beforeAll, describe, expect, it } from "vitest";
import { ZodError } from "zod";

import { DailyQuotaExhaustedError } from "@codebase/inference";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  blockMeaningProviders,
  textBlockMeaning,
} from "../../../../../../../testing/pure-services";
import { FLOOR_PROBABILITY } from "../../../../../core/modules/pronunciation-backfill/modules/score-wordlikeness/score-wordlikeness.constants";
import { DETERMINISTIC_GENERATION_MODEL } from "../../../../../deterministic-model/deterministic-model.constants";
import { DeterministicModelService } from "../../../../../deterministic-model/deterministic-model.service";
import { MODEL } from "../../../../../model/model.constants";
import { SynthesizeDefinitionsService } from "../../../synthesize-definitions/synthesize-definitions.service";

import {
  COMMENT_FAILURE_REASONS,
  DEFAULT_AFFIX_SHARE,
  DEFAULT_NEUTRAL_PHONOTACTICS,
  DEFAULT_WEIGHTS,
  JUDGE_CEILING,
  PRODUCTIVITY_SATURATION,
  RankingConfigurationError,
  RankingModelError,
} from "./rank-candidates.constants";
import { RankCandidatesService } from "./rank-candidates.service";

import type { Model } from "../../../../../model/model.types";
import type {
  CandidatePart,
  ComposedCandidate,
  MeaningJudgeInput,
  SimilarWordSense,
} from "../compose-candidates-from-matches/compose-candidates-from-matches.types";
import type { RankedCandidate } from "./rank-candidates.types";

/** An entry of a commentary reply for candidate `number`. */
function entry(number: number, over: Record<string, unknown> = {}): unknown {
  return {
    candidate: number,
    commentary:
      "The prefix negates what kind means, so the word reads as unkind.",
    rationale: "Joins un and kind to name a lack of kindness.",
    ...over,
  };
}

/** The request the judge sends for these candidates. */
function judging(candidates: readonly MeaningJudgeInput[]): string {
  return textBlockMeaning(createMock<Model>()).judgmentPrompt(
    candidates.map((candidate) =>
      textBlockMeaning(createMock<Model>()).judgedInput({
        ...candidate,
        candidateId: candidate.form,
        rootForms: [],
      }),
    ),
  );
}

/** A synthetic neighbor sense of another word. */
function neighbor(
  number: number,
  over: Partial<SimilarWordSense> = {},
): SimilarWordSense {
  return {
    gloss: `Gloss ${number}.`,
    lemma: `lemma${number}`,
    partOfSpeech: "adj",
    senseId: `sense-${number}`,
    similarity: 0.8,
    ...over,
  };
}

/** A synthetic ranked candidate, `un` plus `kind`, with fields to override. */
function ranked(
  form: string,
  rank = 1,
  over: Partial<ComposedCandidate> = {},
): RankedCandidate {
  return {
    candidate: {
      corpusOccurrences: null,
      fit: 0.6,
      flags: { attested: false, belowFloor: false, blockedByMeaning: null },
      form,
      meaning: null,
      occupants: [],
      parts: [
        {
          appliedSenseId: "s1",
          definition: "not",
          form: "un",
          gloss: "Not.",
          kind: "prefix",
          matchedSenseId: "s0",
          memberCount: 12,
          morphemeId: "m1",
          position: 0,
          similarity: 0.7,
        },
        {
          appliedSenseId: null,
          definition: null,
          form: "kind",
          gloss: "Gentle and caring.",
          kind: "root",
          matchedSenseId: "s2",
          memberCount: null,
          morphemeId: "m2",
          position: 1,
          similarity: 0.6,
        },
      ],
      phonotactics: { score: 0.1, transcription: "/x/", unseen: 0 },
      productivity: 12,
      reasons: [],
      ...over,
    },
    components: {
      phonotactic: 0.7,
      phonotacticScored: true,
      productivity: 0.4,
      semantic: 0.6,
    },
    rank,
    score: 0.6,
  };
}

/** A service over `model`, with the synthesizer over the same model. */
function serviceOver(model: Model): RankCandidatesService {
  return new RankCandidatesService(
    model,
    new SynthesizeDefinitionsService(model),
    textBlockMeaning(model),
  );
}

/** A service whose model replays `reply` for `prompt`. */
function serviceReplying(
  prompt: string,
  reply: unknown,
): RankCandidatesService {
  const model = new DeterministicModelService({
    responses: { [prompt]: reply },
  });

  return new RankCandidatesService(
    model,
    new SynthesizeDefinitionsService(model),
    textBlockMeaning(model),
  );
}

/** A synthetic candidate shown to the judge, with `count` neighbors. */
function shown(form: string, count: number): MeaningJudgeInput {
  return {
    description: `${form} (described)`,
    form,
    neighbors: Array.from({ length: count }, (_, index) => neighbor(index + 1)),
  };
}

/** A model whose name cannot be read, as when its variable is unset. */
function unconfiguredModel(failure: unknown): Model {
  const model = createMock<Model>();

  Object.defineProperty(model, "generationModel", {
    get(): string {
      throw failure;
    },
  });

  return model;
}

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
function rankedWith(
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

describe(RankCandidatesService, () => {
  let service: RankCandidatesService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(RankCandidatesService, {
      providers: [
        { provide: MODEL, useValue: createMock<Model>() },
        SynthesizeDefinitionsService,
        ...blockMeaningProviders(),
      ],
    }));
  });

  /** The ranked components of one candidate. */
  function componentsOf(
    over: Partial<ComposedCandidate>,
    options = OPTIONS,
  ): RankedCandidate["components"] {
    const [only] = service.rankComposed([candidate("x", over)], options);

    if (only === undefined) throw new Error("no candidate");

    return only.components;
  }

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(RankCandidatesService, {
      providers: [
        { provide: MODEL, useValue: createMock<Model>() },
        SynthesizeDefinitionsService,
        ...blockMeaningProviders(),
      ],
    });

    expect(instance).toBeInstanceOf(RankCandidatesService);
  });

  describe("rank", () => {
    const model = createMock<Model>();
    const service = new RankCandidatesService(
      model,
      new SynthesizeDefinitionsService(model),
      textBlockMeaning(model),
    );

    it("ranks with default options and rejects bad ones", () => {
      expect(service.rank([ranked("a").candidate])).toHaveLength(1);
      expect(() => service.rank([], { affixShare: 2 })).toThrow(ZodError);
      expect(() =>
        service.rank([], {
          weights: { phonotactic: 0, productivity: 0, semantic: 0 },
        }),
      ).toThrow(ZodError);
      expect(() => service.rank([], { weights: { semantic: -1 } })).toThrow(
        ZodError,
      );
      expect(() =>
        service.rank([], { unknown: 1 } as unknown as Parameters<
          typeof service.rank
        >[1]),
      ).toThrow(ZodError);
    });

    it("lets a partial weights object keep the other defaults", () => {
      const [only] = service.rank([ranked("a").candidate], {
        weights: { productivity: 0 },
      });

      expect(only?.score).toBeGreaterThan(0);
    });
  });

  describe("meaningJudge", () => {
    it("judges the candidates with one request, naming the senses that carry each", async () => {
      const candidates = [
        shown("alpha", 3),
        shown("beta", 2),
        shown("gamma", 2),
      ];
      const judge = serviceReplying(judging(candidates), {
        judgments: [
          { candidate: 2, carriedBy: [] },
          { candidate: 1, carriedBy: [3, 1] },
        ],
      }).meaningJudge();

      // Senses come back in the order shown, not the order named.
      await expect(judge(candidates)).resolves.toStrictEqual([
        ["sense-1", "sense-3"],
        [],
        undefined,
      ]);
    });

    it("leaves a candidate unjudged for a verdict naming a sense it was not shown, or repeating", async () => {
      const candidates = [shown("alpha", 2), shown("beta", 2)];
      const judge = serviceReplying(judging(candidates), {
        judgments: [
          { candidate: 1, carriedBy: [3] },
          { candidate: 2, carriedBy: [1] },
          { candidate: 2, carriedBy: [] },
          "garbled",
        ],
      }).meaningJudge();

      await expect(judge(candidates)).resolves.toStrictEqual([
        undefined,
        ["sense-1"],
      ]);
    });

    it("sends a candidate with no neighbor nowhere and leaves it unjudged", async () => {
      const candidates = [shown("alpha", 0), shown("beta", 2)];
      const judge = serviceReplying(judging([shown("beta", 2)]), {
        judgments: [{ candidate: 1, carriedBy: [] }],
      }).meaningJudge();

      await expect(judge(candidates)).resolves.toStrictEqual([undefined, []]);
    });

    it("sends no request when there is nothing to judge, and does not read the model name", async () => {
      const model = unconfiguredModel(new ZodError([]));
      const judge = serviceOver(model).meaningJudge();

      await expect(judge([])).resolves.toStrictEqual([]);
      await expect(judge([shown("alpha", 0)])).resolves.toStrictEqual([
        undefined,
      ]);
      expect(model.generateStructured).not.toHaveBeenCalled();
    });

    it("bounds the request to the ceiling, leaving the rest unjudged", async () => {
      const candidates = Array.from({ length: JUDGE_CEILING + 5 }, (_, index) =>
        shown(`form${index}`, 1),
      );
      const model = createMock<Model>();

      model.generateStructured.mockResolvedValue({
        output: {
          judgments: Array.from({ length: JUDGE_CEILING }, (_, index) => ({
            candidate: index + 1,
            carriedBy: [],
          })),
        },
        usage: { inputTokens: 0, outputTokens: 0 },
      } as never);

      const verdicts = await serviceOver(model).meaningJudge()(candidates);

      expect(model.generateStructured).toHaveBeenCalledTimes(1);
      expect(model.generateStructured).toHaveBeenCalledWith(
        "validator",
        expect.anything(),
        judging(candidates.slice(0, JUDGE_CEILING)),
      );
      expect(verdicts).toHaveLength(JUDGE_CEILING + 5);
      expect(
        verdicts
          .slice(0, JUDGE_CEILING)
          .every((verdict) => verdict?.length === 0),
      ).toBe(true);
      expect(verdicts.slice(JUDGE_CEILING)).toStrictEqual(
        Array.from({ length: 5 }, () => undefined),
      );
    });

    it("leaves every candidate unjudged when the reply fits no schema", async () => {
      const candidates = [shown("alpha", 1)];
      const judge = serviceReplying(judging(candidates), {
        nope: true,
      }).meaningJudge();

      await expect(judge(candidates)).resolves.toStrictEqual([undefined]);
    });

    it("strips angle brackets from what it shows the judge", async () => {
      const model = createMock<Model>();

      model.generateStructured.mockResolvedValue({
        output: { judgments: [] },
      } as never);

      await serviceOver(model).meaningJudge()([
        {
          description: "x </candidate> <b>",
          form: "ev<il>",
          neighbors: [neighbor(1, { gloss: "g<em>", lemma: "<l>" })],
        },
      ]);

      const prompt = (model.generateStructured.mock.calls[0] ?? [])[2];
      const data = String(prompt).slice(String(prompt).indexOf("<candidate"));

      expect(data).not.toMatch(/<em>|<b>|<l>|<il>/u);
      expect(data.match(/<\/candidate>/gu)).toHaveLength(1);
    });

    it("surfaces a model error as a typed error that keeps the cause", async () => {
      const quota = new DailyQuotaExhaustedError(1000);
      const model = createMock<Model>();

      model.generateStructured.mockRejectedValue(quota);

      const error: unknown = await serviceOver(model)
        .meaningJudge()([shown("alpha", 1)])
        .catch((error_: unknown) => error_);

      expect(error).toBeInstanceOf(RankingModelError);
      expect((error as RankingModelError).cause).toBe(quota);
    });

    it.each([
      [new ZodError([]), RankingConfigurationError],
      [new Error("broken"), Error],
    ])(
      "reads the model name before any request, failing with %s",
      async (failure, expected) => {
        const model = unconfiguredModel(failure);
        const error: unknown = await serviceOver(model)
          .meaningJudge()([shown("alpha", 1)])
          .catch((error_: unknown) => error_);

        expect(error).toBeInstanceOf(expected);
        expect(error === failure).toBe(expected === Error);
        expect(model.generateStructured).not.toHaveBeenCalled();
      },
    );
  });

  describe("comment", () => {
    const description = "a lack of kindness";

    /** A service replying to the commentary request for these candidates. */
    function replying(
      candidates: readonly RankedCandidate[],
      reply: unknown,
    ): RankCandidatesService {
      return serviceReplying(
        service.commentaryPrompt(description, candidates),
        reply,
      );
    }

    it("comments on each candidate from one request", async () => {
      const candidates = [ranked("unkind"), ranked("unkindly", 2)];
      const result = await replying(candidates, {
        commentaries: [entry(2, { rationale: "Second." }), entry(1)],
      }).comment({ candidates, description });

      expect(result.outcome).toBe("commented");
      expect(result.requests).toBe(1);
      expect(result.failed).toStrictEqual([]);
      expect(result.model).toBe(DETERMINISTIC_GENERATION_MODEL);
      expect(result.version).not.toBeNull();
      expect(result.commented).toMatchObject([
        {
          candidate: 0,
          form: "unkind",
          rationale: "Joins un and kind to name a lack of kindness.",
        },
        { candidate: 1, form: "unkindly", rationale: "Second." },
      ]);
    });

    it("is deterministic for the same input", async () => {
      const candidates = [ranked("unkind")];
      const service = replying(candidates, { commentaries: [entry(1)] });

      await expect(
        service.comment({ candidates, description }),
      ).resolves.toStrictEqual(
        await service.comment({ candidates, description }),
      );
    });

    it("comments on the top three by default and at most the limit, never past ten", async () => {
      const candidates = ["a", "b", "c", "d"].map((form, index) =>
        ranked(form, index + 1),
      );
      const top = candidates.slice(0, 3);
      const result = await replying(top, {
        commentaries: [entry(1), entry(2), entry(3)],
      }).comment({ candidates, description });

      expect(result.commented.map(({ form }) => form)).toStrictEqual([
        "a",
        "b",
        "c",
      ]);

      const one = await replying(candidates.slice(0, 1), {
        commentaries: [entry(1)],
      }).comment({ candidates, description, limit: 1 });

      expect(one.commented).toHaveLength(1);
      await expect(
        replying([], {}).comment({ candidates, description, limit: 11 }),
      ).rejects.toBeInstanceOf(ZodError);
      await expect(
        replying([], {}).comment({ candidates, description, limit: 0 }),
      ).rejects.toBeInstanceOf(ZodError);
    });

    it("sends no request for no candidates", async () => {
      const model = createMock<Model>();
      const result = await serviceOver(model).comment({
        candidates: [],
        description,
      });

      expect(result).toStrictEqual({
        commented: [],
        failed: [],
        model: null,
        outcome: "no-candidates",
        requests: 0,
        version: null,
      });
      expect(model.generateStructured).not.toHaveBeenCalled();
    });

    it("rejects an empty or overlong description", async () => {
      const model = createMock<Model>();
      const service = new RankCandidatesService(
        model,
        new SynthesizeDefinitionsService(model),
        textBlockMeaning(model),
      );

      await expect(
        service.comment({ candidates: [], description: " " }),
      ).rejects.toBeInstanceOf(ZodError);
      await expect(
        service.comment({ candidates: [], description: "a".repeat(501) }),
      ).rejects.toBeInstanceOf(ZodError);
    });

    it("fails every candidate when the reply fits no schema", async () => {
      const candidates = [ranked("unkind")];
      const result = await replying(candidates, { nope: [] }).comment({
        candidates,
        description,
      });

      expect(result.failed).toStrictEqual([
        { candidate: 0, reason: COMMENT_FAILURE_REASONS.badReply },
      ]);
      expect(result.commented).toStrictEqual([]);
    });

    it.each([
      ["an index outside the candidates", entry(2), "missing"],
      ["a candidate it does not name", entry(0), "missing"],
      ["an entry that is not an object", "nope", "missing"],
      ["a missing field", { candidate: 1, commentary: "x" }, "invalid"],
      ["an empty rationale", entry(1, { rationale: " " }), "empty"],
      ["a long rationale", entry(1, { rationale: "a".repeat(301) }), "tooLong"],
      ["long commentary", entry(1, { commentary: "a".repeat(601) }), "tooLong"],
      ["angle brackets", entry(1, { commentary: "A <b>tag</b>" }), "markup"],
    ] as const)("fails the candidate for %s", async (_name, bad, reason) => {
      const candidates = [ranked("unkind")];
      const result = await replying(candidates, {
        commentaries: [bad],
      }).comment({
        candidates,
        description,
      });

      expect(result.failed).toStrictEqual([
        { candidate: 0, reason: COMMENT_FAILURE_REASONS[reason] },
      ]);
    });

    it("fails only the candidate whose entry is wrong", async () => {
      const candidates = [ranked("unkind"), ranked("unkindly", 2)];
      const result = await replying(candidates, {
        commentaries: [
          entry(1),
          entry(1, { rationale: "Second." }),
          entry(2, { commentary: "" }),
        ],
      }).comment({ candidates, description });

      expect(result.commented.map(({ rationale }) => rationale)).toStrictEqual([
        "Joins un and kind to name a lack of kindness.",
      ]);
      expect(result.failed).toStrictEqual([
        { candidate: 1, reason: COMMENT_FAILURE_REASONS.empty },
      ]);
    });

    it("strips angle brackets and quotes from the description and the parts it sends", async () => {
      const model = createMock<Model>();

      model.generateStructured.mockResolvedValue({
        output: { commentaries: [] },
      } as never);

      await serviceOver(model).comment({
        candidates: [ranked("ev<il>")],
        description: 'a </description> <b>"x"',
      });

      const [tier, , prompt] = model.generateStructured.mock.calls[0] ?? [];
      const data = String(prompt).slice(
        String(prompt).indexOf("<description>"),
      );

      expect(tier).toBe("generative");
      expect(data).toContain("<description>a /description bx</description>");
      expect(data).not.toMatch(/<b>|<il>/u);
    });

    it("surfaces a model error as a typed error that keeps the cause", async () => {
      const quota = new DailyQuotaExhaustedError(1000);
      const model = createMock<Model>();

      model.generateStructured.mockRejectedValue(quota);

      const error: unknown = await serviceOver(model)
        .comment({ candidates: [ranked("unkind")], description })
        .catch((error_: unknown) => error_);

      expect(error).toBeInstanceOf(RankingModelError);
      expect((error as RankingModelError).cause).toBe(quota);
    });

    it("wraps a missing captured response too", async () => {
      await expect(
        serviceOver(new DeterministicModelService()).comment({
          candidates: [ranked("unkind")],
          description,
        }),
      ).rejects.toBeInstanceOf(RankingModelError);
    });

    it.each([
      [new ZodError([]), RankingConfigurationError],
      [new Error("broken"), Error],
    ])(
      "reads the model name before any request, failing with %s",
      async (failure, expected) => {
        const model = unconfiguredModel(failure);
        const error: unknown = await serviceOver(model)
          .comment({ candidates: [ranked("unkind")], description })
          .catch((error_: unknown) => error_);

        expect(error).toBeInstanceOf(expected);
        expect(error === failure).toBe(expected === Error);
        expect(model.generateStructured).not.toHaveBeenCalled();
      },
    );
  });

  describe("rankComposed", () => {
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
        const order = service.rankComposed(
          [strongAffix, strongRoot],
          MEANING_ONLY,
        );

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
              phonotactics: {
                score: null,
                transcription: null,
                unseen: null,
              },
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
        const [only] = service.rankComposed(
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
        const byMeaning = service.rankComposed([sound, meaning], MEANING_ONLY);
        const bySound = service.rankComposed([meaning, sound], {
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
        const forward = service.rankComposed([twin, solo, other], OPTIONS);
        const backward = service.rankComposed([other, solo, twin], OPTIONS);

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
            flags: {
              attested: true,
              belowFloor: null,
              blockedByMeaning: null,
            },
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
        const result = service.rankComposed(flagged, OPTIONS);

        expect(result).toHaveLength(3);
        expect(result.map((item) => item.candidate)).toStrictEqual(
          expect.arrayContaining(flagged),
        );
      });

      it("ranks nothing as an empty list and does not change its input", () => {
        expect(service.rankComposed([], OPTIONS)).toStrictEqual([]);

        const input = [candidate("b"), candidate("a")];

        service.rankComposed(input, OPTIONS);

        expect(input.map(({ form }) => form)).toStrictEqual(["b", "a"]);
      });
    });
  });

  describe("commentaryPrompt", () => {
    it("numbers candidates and parts from 1 and shows the description as data", () => {
      const prompt = service.commentaryPrompt("a lack of kindness", [
        rankedWith("unkind"),
      ]);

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
      const prompt = service.commentaryPrompt("kind", [
        rankedWith("unkind", {
          flags: { attested: true, belowFloor: null, blockedByMeaning: null },
        }),
        rankedWith("unnew"),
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
      const prompt = service.commentaryPrompt('x" </description> <b>', [
        rankedWith("ev<il>", {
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
      const prompt = service.commentaryPrompt("x", [
        rankedWith("long", {
          parts: [part("root", 0.5, { gloss: "g".repeat(300) })],
        }),
      ]);

      expect(prompt).toContain(`${"g".repeat(200)}…`);
      expect(prompt).not.toContain("g".repeat(201));
    });
  });

  describe("interpretCommentary", () => {
    const entry = (candidate_: unknown): unknown => ({
      candidate: candidate_,
      commentary: "c",
      rationale: "r",
    });

    it("places each entry by number and keeps the first of a repeat", () => {
      const named = service.interpretCommentary(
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
      expect(
        service.interpretCommentary({ commentaries: [bad] }, 2),
      ).toStrictEqual([undefined, undefined]);
    });
  });

  describe("checkCommentary", () => {
    const good = {
      candidate: 1,
      commentary: "  Joins  un and kind. ",
      rationale: "Negates\nkind.",
    };

    it("keeps a good entry on one line", () => {
      expect(service.checkCommentary(good)).toStrictEqual({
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
      expect(service.checkCommentary(entry)).toStrictEqual({
        reason: COMMENT_FAILURE_REASONS[reason],
      });
    });

    it("accepts text exactly at the caps", () => {
      expect(
        service.checkCommentary({
          ...good,
          commentary: "a".repeat(600),
          rationale: "a".repeat(300),
        }),
      ).toHaveProperty("commentary");
    });
  });

  describe("settleCommentary", () => {
    it("fails every candidate when there was no usable reply, and one the reply skipped", () => {
      expect(service.settleCommentary(undefined, 0)).toStrictEqual({
        reason: COMMENT_FAILURE_REASONS.badReply,
      });
      expect(service.settleCommentary([undefined], 0)).toStrictEqual({
        reason: COMMENT_FAILURE_REASONS.missing,
      });
    });
  });
});
