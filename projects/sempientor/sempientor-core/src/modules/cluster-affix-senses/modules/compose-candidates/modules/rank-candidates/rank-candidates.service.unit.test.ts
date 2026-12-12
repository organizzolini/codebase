import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";
import { ZodError } from "zod";

import { DailyQuotaExhaustedError } from "@codebase/inference";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { DETERMINISTIC_GENERATION_MODEL } from "../../../../../deterministic-model/deterministic-model.constants";
import { DeterministicModelService } from "../../../../../deterministic-model/deterministic-model.service";
import { MODEL } from "../../../../../model/model.constants";
import {
  judgedInput,
  judgmentPrompt,
} from "../assay-candidates/modules/block-meaning/block-meaning.utilities";

import {
  COMMENT_FAILURE_REASONS,
  JUDGE_CEILING,
  RankingConfigurationError,
  RankingModelError,
} from "./rank-candidates.constants";
import { RankCandidatesService } from "./rank-candidates.service";
import { commentaryPrompt } from "./rank-candidates.utilities";

import type { Model } from "../../../../../model/model.types";
import type {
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
  return judgmentPrompt(
    candidates.map((candidate) =>
      judgedInput({ ...candidate, candidateId: candidate.form, rootForms: [] }),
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

/** A service whose model replays `reply` for `prompt`. */
function serviceReplying(
  prompt: string,
  reply: unknown,
): RankCandidatesService {
  return new RankCandidatesService(
    new DeterministicModelService({ responses: { [prompt]: reply } }),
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

describe(RankCandidatesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(RankCandidatesService, {
      providers: [{ provide: MODEL, useValue: createMock<Model>() }],
    });

    expect(instance).toBeInstanceOf(RankCandidatesService);
  });

  describe("rank", () => {
    const service = new RankCandidatesService(createMock<Model>());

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
      const judge = new RankCandidatesService(model).meaningJudge();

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

      const verdicts = await new RankCandidatesService(model).meaningJudge()(
        candidates,
      );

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

      await new RankCandidatesService(model).meaningJudge()([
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

      const error: unknown = await new RankCandidatesService(model)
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
        const error: unknown = await new RankCandidatesService(model)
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
      return serviceReplying(commentaryPrompt(description, candidates), reply);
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
      const result = await new RankCandidatesService(model).comment({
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
      const service = new RankCandidatesService(createMock<Model>());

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

      await new RankCandidatesService(model).comment({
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

      const error: unknown = await new RankCandidatesService(model)
        .comment({ candidates: [ranked("unkind")], description })
        .catch((error_: unknown) => error_);

      expect(error).toBeInstanceOf(RankingModelError);
      expect((error as RankingModelError).cause).toBe(quota);
    });

    it("wraps a missing captured response too", async () => {
      await expect(
        new RankCandidatesService(new DeterministicModelService()).comment({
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
        const error: unknown = await new RankCandidatesService(model)
          .comment({ candidates: [ranked("unkind")], description })
          .catch((error_: unknown) => error_);

        expect(error).toBeInstanceOf(expected);
        expect(error === failure).toBe(expected === Error);
        expect(model.generateStructured).not.toHaveBeenCalled();
      },
    );
  });
});
