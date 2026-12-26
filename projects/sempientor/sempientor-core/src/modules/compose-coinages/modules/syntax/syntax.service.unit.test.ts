import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it, vi } from "vitest";
import { ZodError } from "zod";

import {
  DailyQuotaExhaustedError,
  GraphRunsService,
} from "@codebase/inference";
import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ModelFailuresService } from "../../../model/modules/model-failures/model-failures.service";
import { MatchMorphemesService } from "../../../similar-senses/modules/match-morphemes/match-morphemes.service";
import { ReadRepliesService } from "../semant/modules/synthesize-definitions/modules/read-replies/read-replies.service";

import { ComposeCandidatesFromMatchesService } from "./modules/compose-candidates-from-matches/compose-candidates-from-matches.service";
import {
  RankingConfigurationError,
  RankingModelError,
} from "./modules/rank-candidates/rank-candidates.constants";
import { RankCandidatesService } from "./modules/rank-candidates/rank-candidates.service";
import { SelectShownService } from "./modules/select-shown/select-shown.service";
import {
  MORPHEME_FORMS_SQL,
  SYNTAX_NOTES,
  SYNTAX_READINGS_SQL,
  SyntaxConfigurationError,
  SyntaxInputError,
} from "./syntax.constants";
import { SyntaxService } from "./syntax.service";

import type { Model } from "../../../model/model.types";
import type { MorphemeMatches } from "../../../similar-senses/modules/match-morphemes/match-morphemes.types";
import type {
  ComposedCandidate,
  ComposedCandidates,
} from "./modules/compose-candidates-from-matches/compose-candidates-from-matches.types";
import type { CommentedCandidates } from "./modules/rank-candidates/rank-candidates.types";
import type { DeepMocked } from "@golevelup/ts-vitest";
import type { MockInstance } from "vitest";

const MOCKS = [
  ComposeCandidatesFromMatchesService,
  DataSource,
  GraphRunsService,
  MatchMorphemesService,
  RankCandidatesService,
];

const ONE_EACH: MorphemeMatches = {
  affixes: [
    {
      form: "un",
      gloss: "Not.",
      kind: "prefix",
      memberCount: 7,
      morphemeId: "m1",
      senseId: "s1",
      similarity: 0.5,
    },
  ],
  reason: null,
  roots: [
    {
      form: "kind",
      gloss: "Gentle.",
      lemma: "kind",
      morphemeId: "m2",
      partOfSpeech: "adj",
      senseId: "s2",
      similarity: 0.7,
      wordId: "w2",
    },
  ],
};

/** As many as the command asks for, so no note. */
const MATCHES: MorphemeMatches = {
  ...ONE_EACH,
  affixes: ONE_EACH.affixes.flatMap((affix) =>
    Array.from({ length: 10 }, () => affix),
  ),
  roots: ONE_EACH.roots.flatMap((root) =>
    Array.from({ length: 10 }, () => root),
  ),
};

const NOTHING: ComposedCandidates = {
  affixesSkipped: 0,
  candidates: [],
  counts: {
    afterForm: 0,
    afterMeaning: 0,
    afterPhonotactics: 0,
    composed: 0,
    composedBeforeCap: 0,
    meaningChecked: 0,
  },
  reason: null,
};

/** The service over mocked matcher and composer, a real ranker and a mocked commentary. */
function build(): {
  comment: MockInstance<RankCandidatesService["comment"]>;
  composer: DeepMocked<ComposeCandidatesFromMatchesService>;
  dataSource: DeepMocked<DataSource>;
  graphRuns: DeepMocked<GraphRunsService>;
  matcher: DeepMocked<MatchMorphemesService>;
  ranker: RankCandidatesService;
  service: SyntaxService;
} {
  const composer = createMock<ComposeCandidatesFromMatchesService>();
  const dataSource = createMock<DataSource>();
  const graphRuns = createMock<GraphRunsService>();
  const matcher = createMock<MatchMorphemesService>();
  const ranker = new RankCandidatesService(
    createMock<Model>(),
    new ReadRepliesService(),
  );

  dataSource.query.mockResolvedValue([]);
  graphRuns.recordOnce.mockResolvedValue(undefined);
  matcher.matchMorphemes.mockResolvedValue(MATCHES);
  const comment = vi
    .spyOn(ranker, "comment")
    .mockResolvedValue(commentaryFor(MAXIMUM_SHOWN));

  return {
    comment,
    composer,
    dataSource,
    graphRuns,
    matcher,
    ranker,
    service: new SyntaxService(
      composer,
      dataSource,
      graphRuns,
      matcher,
      ranker,
      new SelectShownService(),
      new ModelFailuresService(),
    ),
  };
}

/** A composed candidate of the given form, with a fit that sets its rank. */
function candidate(
  form: string,
  similarity: number,
  over: Partial<ComposedCandidate> & {
    attested?: boolean;
    blocked?: boolean;
  } = {},
): ComposedCandidate {
  const { attested = false, blocked, ...rest } = over;

  return {
    corpusOccurrences: null,
    fit: similarity,
    flags: {
      attested,
      belowFloor: false,
      blockedByMeaning: blocked ?? null,
    },
    form,
    meaning: null,
    occupants: attested
      ? [{ partOfSpeech: "adjective", wordId: `w-${form}` }]
      : [],
    parts: [
      {
        appliedSenseId: null,
        definition: null,
        form,
        gloss: "A gloss.",
        kind: "root",
        matchedSenseId: `s-${form}`,
        memberCount: null,
        morphemeId: `m-${form}`,
        position: 0,
        similarity,
      },
    ],
    phonotactics: { score: 0.5, transcription: "/x/", unseen: 0 },
    productivity: 5,
    reasons: [],
    ...rest,
  };
}

/** More candidates than any request shows. */
const MAXIMUM_SHOWN = 10;

/** A commentary for the first `size` candidates, each written. */
function commentaryFor(size: number): CommentedCandidates {
  return {
    commented: Array.from({ length: size }, (_, index) => ({
      candidate: index,
      commentary: `Commentary ${String(index)}.`,
      form: "x",
      rationale: `Rationale ${String(index)}.`,
    })),
    failed: [],
    model: "model",
    outcome: "commented",
    requests: 1,
    version: "version",
  };
}

/** The composer's answer holding the candidates. */
function composedOf(...candidates: ComposedCandidate[]): ComposedCandidates {
  return {
    ...NOTHING,
    candidates,
    counts: { ...NOTHING.counts, composed: candidates.length },
  };
}

describe(SyntaxService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SyntaxService, {
      mocks: MOCKS,
      providers: [SelectShownService, ModelFailuresService],
    });

    expect(instance).toBeInstanceOf(SyntaxService);
  });

  describe("the request", () => {
    it("refuses what does not fit before any call", async () => {
      expect.hasAssertions();

      const { matcher, service } = build();

      for (const input of [
        { description: "   " },
        { description: "x".repeat(501) },
        { description: "ok", limit: 0 },
        { description: "ok", limit: 11 },
        { description: "ok", limit: 1.5 },
        { description: "ok", extra: 1 } as never,
      ]) {
        await expect(service.syntax(input)).rejects.toThrow(SyntaxInputError);
      }

      expect(matcher.matchMorphemes).not.toHaveBeenCalled();
    });

    it("records the answer in a thread of its own keyed by the request as parsed", async () => {
      expect.hasAssertions();

      const { graphRuns, service } = build();

      await service.syntax({ description: "  gentle  " });

      expect(graphRuns.recordOnce).toHaveBeenCalledExactlyOnceWith(
        {
          arguments: { description: "gentle", language: "en", limit: 5 },
          command: "syntax",
        },
        expect.objectContaining({ description: "gentle" }),
      );
    });

    it("trims the description and defaults the rest", async () => {
      expect.hasAssertions();

      const { composer, matcher, service } = build();

      composer.compose.mockResolvedValue(composedOf(candidate("kinder", 0.8)));

      const result = await service.syntax({ description: "  gentle  " });

      expect(matcher.matchMorphemes).toHaveBeenCalledExactlyOnceWith({
        affixCount: 10,
        description: "gentle",
        language: "en",
        rootCount: 10,
      });
      expect(result).toMatchObject({
        description: "gentle",
        includeDictionary: false,
        language: "en",
      });
    });
  });

  describe("matching", () => {
    it.each(["no-embeddings", "no-matches"] as const)(
      "answers an empty result for %s, composing nothing",
      async (reason) => {
        expect.hasAssertions();

        const { composer, matcher, service } = build();

        matcher.matchMorphemes.mockResolvedValue({
          affixes: [],
          reason,
          roots: [],
        });

        const result = await service.syntax({ description: "gentle" });

        expect(result).toMatchObject({
          candidates: [],
          composed: 0,
          meaningJudged: false,
          notes: [],
          quotaExhausted: false,
          reason,
        });
        expect(composer.compose).not.toHaveBeenCalled();
      },
    );

    it("types an unset embedding model, which is a ZodError, as a configuration error", async () => {
      expect.hasAssertions();

      const { matcher, service } = build();
      const cause = new ZodError([]);

      matcher.matchMorphemes.mockRejectedValue(cause);

      const failure = await service
        .syntax({ description: "gentle" })
        .catch((error: unknown) => error);

      expect(failure).toBeInstanceOf(SyntaxConfigurationError);
      expect((failure as Error).cause).toBe(cause);
    });

    it("types a missing variable as a configuration error", async () => {
      const { matcher, service } = build();

      matcher.matchMorphemes.mockRejectedValue(
        new Error('Configuration key "OPENROUTER_API_KEY" does not exist'),
      );

      await expect(service.syntax({ description: "gentle" })).rejects.toThrow(
        SyntaxConfigurationError,
      );
    });

    it("answers an empty result when a spent quota stops the embedding, even through a cause", async () => {
      expect.hasAssertions();

      const { matcher, service } = build();

      matcher.matchMorphemes.mockRejectedValue(
        new Error("embed failed", { cause: new DailyQuotaExhaustedError(50) }),
      );

      await expect(
        service.syntax({ description: "gentle" }),
      ).resolves.toMatchObject({
        candidates: [],
        quotaExhausted: true,
        reason: "quota-exhausted",
      });
    });

    it("lets any other failure through", async () => {
      const { matcher, service } = build();

      matcher.matchMorphemes.mockRejectedValue(new Error("connection lost"));

      await expect(service.syntax({ description: "gentle" })).rejects.toThrow(
        "connection lost",
      );
    });
  });

  describe("composing", () => {
    it("composes with the judge over the first 25 candidates and says the meaning was judged when a candidate has a verdict", async () => {
      expect.hasAssertions();

      const { composer, ranker, service } = build();
      const judge = vi.spyOn(ranker, "meaningJudge");

      composer.compose.mockResolvedValue(
        composedOf(candidate("kinder", 0.8, { blocked: false })),
      );

      const result = await service.syntax({ description: "gentle" });

      expect(composer.compose).toHaveBeenCalledExactlyOnceWith(
        {
          affixes: MATCHES.affixes,
          language: "en",
          maximumMeaningChecks: 25,
          roots: MATCHES.roots,
        },
        judge.mock.results[0]?.value,
      );
      expect(result.meaningJudged).toBe(true);
      expect(result.notes).toStrictEqual([]);
    });

    it("answers the composer's reason when nothing was composed, with no meaning verdict", async () => {
      expect.hasAssertions();

      const { composer, service } = build();

      composer.compose.mockResolvedValue({
        ...NOTHING,
        reason: "no-affixes",
      });

      await expect(
        service.syntax({ description: "gentle" }),
      ).resolves.toMatchObject({
        candidates: [],
        meaningJudged: false,
        reason: "no-affixes",
      });
    });

    it("says no meaning was judged when the judge's reply gave no candidate a verdict", async () => {
      expect.hasAssertions();

      const { composer, service } = build();

      composer.compose.mockResolvedValue(composedOf(candidate("kinder", 0.8)));

      await expect(
        service.syntax({ description: "gentle" }),
      ).resolves.toMatchObject({ meaningJudged: false });
    });

    it("says no meaning was judged when no survivor had neighbors to judge against", async () => {
      expect.hasAssertions();

      const { composer, service } = build();

      composer.compose.mockResolvedValue(
        composedOf(candidate("kinder", 0.8), candidate("fairer", 0.7)),
      );

      const result = await service.syntax({ description: "gentle" });

      expect(result.candidates).toHaveLength(2);
      expect(result.meaningJudged).toBe(false);
    });

    it("notes fewer roots or affixes than asked and the affixes left out, in plain lines", async () => {
      expect.hasAssertions();

      const { composer, matcher, service } = build();

      matcher.matchMorphemes.mockResolvedValue({
        affixes: ONE_EACH.affixes,
        reason: null,
        roots: ONE_EACH.roots,
      });
      composer.compose.mockResolvedValue({
        ...composedOf(candidate("kinder", 0.8)),
        affixesSkipped: 2,
      });

      const result = await service.syntax({ description: "gentle" });

      expect(result.notes).toStrictEqual([
        "Only 1 root was found near the description, fewer than the 10 asked for",
        "Only 1 affix was found near the description, fewer than the 10 asked for",
        "2 matched affixes had no sense to apply and were left out",
      ]);
    });

    it("says one affix left out in the singular, and plural roots as plural", async () => {
      expect.hasAssertions();

      const { composer, matcher, service } = build();

      matcher.matchMorphemes.mockResolvedValue({
        affixes: MATCHES.affixes,
        reason: null,
        roots: MATCHES.roots.slice(0, 5),
      });
      composer.compose.mockResolvedValue({
        ...composedOf(candidate("kinder", 0.8)),
        affixesSkipped: 1,
      });

      const result = await service.syntax({ description: "gentle" });

      expect(result.notes).toStrictEqual([
        "Only 5 roots were found near the description, fewer than the 10 asked for",
        "1 matched affix had no sense to apply and was left out",
      ]);
    });

    it("composes again with no meaning check when the judge fails on a model error, and says why", async () => {
      expect.hasAssertions();

      const { composer, service } = build();

      composer.compose
        .mockRejectedValueOnce(
          new RankingModelError(new Error("provider unavailable")),
        )
        .mockResolvedValueOnce(composedOf(candidate("kinder", 0.8)));

      const result = await service.syntax({ description: "gentle" });

      expect(composer.compose).toHaveBeenCalledTimes(2);
      expect(composer.compose).toHaveBeenLastCalledWith({
        affixes: MATCHES.affixes,
        language: "en",
        maximumMeaningChecks: 0,
        roots: MATCHES.roots,
      });
      expect(result).toMatchObject({
        meaningJudged: false,
        notes: [`${SYNTAX_NOTES.meaningFailed}: provider unavailable`],
        quotaExhausted: false,
      });
      expect(result.candidates).toHaveLength(1);
    });

    it("names a spent quota found through the cause of the judge's failure", async () => {
      expect.hasAssertions();

      const { composer, service } = build();

      composer.compose
        .mockRejectedValueOnce(
          new RankingModelError(new DailyQuotaExhaustedError(50)),
        )
        .mockResolvedValueOnce(composedOf(candidate("kinder", 0.8)));

      await expect(
        service.syntax({ description: "gentle" }),
      ).resolves.toMatchObject({
        meaningJudged: false,
        notes: [SYNTAX_NOTES.meaningQuota],
        quotaExhausted: true,
      });
    });

    it("degrades the same way when the quota stops the embedding of the neighbors", async () => {
      expect.hasAssertions();

      const { composer, service } = build();

      composer.compose
        .mockRejectedValueOnce(new DailyQuotaExhaustedError(50))
        .mockResolvedValueOnce(composedOf(candidate("kinder", 0.8)));

      await expect(
        service.syntax({ description: "gentle" }),
      ).resolves.toMatchObject({
        notes: [SYNTAX_NOTES.meaningQuota],
        quotaExhausted: true,
      });
    });

    describe("a judge that ran", () => {
      /** A meaning with `count` neighbors, as a screened candidate carries it. */
      const meaningWith = (count: number): ComposedCandidate["meaning"] => ({
        description: "d",
        nearestSimilarity: 0.9,
        neighbors: Array.from({ length: count }, (_, index) => ({
          gloss: "g",
          lemma: "w",
          partOfSpeech: "adj",
          senseId: `n${String(index)}`,
          similarity: 0.9,
        })),
      });

      it("says so when it was sent candidates and gave a verdict for none", async () => {
        expect.hasAssertions();

        const { composer, service } = build();

        composer.compose.mockResolvedValue(
          composedOf(candidate("kinder", 0.8, { meaning: meaningWith(2) })),
        );

        await expect(
          service.syntax({ description: "gentle" }),
        ).resolves.toMatchObject({
          meaningJudged: false,
          notes: [SYNTAX_NOTES.meaningNoVerdict],
        });
      });

      it("says nothing when no candidate had a neighbor to be judged by", async () => {
        expect.hasAssertions();

        const { composer, service } = build();

        composer.compose.mockResolvedValue(
          composedOf(candidate("kinder", 0.8, { meaning: meaningWith(0) })),
        );

        await expect(
          service.syntax({ description: "gentle" }),
        ).resolves.toMatchObject({ meaningJudged: false, notes: [] });
      });

      it("says nothing of it when a verdict came back", async () => {
        expect.hasAssertions();

        const { composer, service } = build();

        composer.compose.mockResolvedValue(
          composedOf(
            candidate("kinder", 0.8, {
              blocked: false,
              meaning: meaningWith(2),
            }),
          ),
        );

        await expect(
          service.syntax({ description: "gentle" }),
        ).resolves.toMatchObject({ meaningJudged: true, notes: [] });
      });
    });

    it("types an unset generation model as a configuration error", async () => {
      const { composer, service } = build();

      composer.compose.mockRejectedValue(
        new RankingConfigurationError(new ZodError([])),
      );

      await expect(service.syntax({ description: "gentle" })).rejects.toThrow(
        SyntaxConfigurationError,
      );
    });

    it("lets a failure that is not the model's through", async () => {
      const { composer, service } = build();

      composer.compose.mockRejectedValue(new Error("connection lost"));

      await expect(service.syntax({ description: "gentle" })).rejects.toThrow(
        "connection lost",
      );
      expect(composer.compose).toHaveBeenCalledTimes(1);
    });
  });

  describe("selecting", () => {
    const COMPOSED = composedOf(
      candidate("unkind", 0.9, { attested: true }),
      candidate("kinder", 0.8),
      candidate("unnew", 0.7, { blocked: true }),
      candidate("fairer", 0.6, { blocked: false }),
    );

    it("keeps existing words, marked, in the ranking when asked and drops the meaning-blocked, naming them", async () => {
      expect.hasAssertions();

      const { comment, composer, service } = build();

      composer.compose.mockResolvedValue(COMPOSED);

      const result = await service.syntax({
        description: "gentle",
        includeDictionary: true,
      });

      expect(result.candidates.map(({ form }) => form)).toStrictEqual([
        "unkind",
        "kinder",
        "fairer",
      ]);
      expect(result.candidates.map(({ attested }) => attested)).toStrictEqual([
        true,
        false,
        false,
      ]);
      expect(result.candidates.map(({ rank }) => rank)).toStrictEqual([
        1, 2, 3,
      ]);
      expect(result).toMatchObject({
        blocked: ["unnew"],
        composed: 4,
        eligible: 3,
        reason: null,
        truncated: false,
      });
      expect(
        comment.mock.calls[0]?.[0].candidates.map(
          ({ candidate: shown }) => shown.form,
        ),
      ).toStrictEqual(["unkind", "kinder", "fairer"]);
    });

    it("shows only gaps by default", async () => {
      expect.hasAssertions();

      const { composer, service } = build();

      composer.compose.mockResolvedValue(COMPOSED);

      const result = await service.syntax({ description: "gentle" });

      expect(result.candidates.map(({ form }) => form)).toStrictEqual([
        "kinder",
        "fairer",
      ]);
      expect(result).toMatchObject({ eligible: 2, includeDictionary: false });
    });

    describe("with stored readings", () => {
      /** The stored morphemes and readings the database answers with. */
      function store(
        dataSource: DeepMocked<DataSource>,
        readings: Record<string, unknown>[],
      ): void {
        dataSource.query.mockImplementation(async (sql: string) => {
          await Promise.resolve();

          if (sql === MORPHEME_FORMS_SQL) {
            return ["kinder", "fairer", "unkind"].map((form) => ({
              form,
              id: `f-${form}`,
              kind: "root",
            }));
          }

          return sql === SYNTAX_READINGS_SQL ? readings : [];
        });
      }

      const reading = (
        form: string,
        over: Record<string, unknown>,
      ): Record<string, unknown> => ({
        breaksSpelling: false,
        form,
        newSense: false,
        partOfSpeechMatches: true,
        partsKey: `f-${form}:`,
        score: 0.5,
        wordId: null,
        ...over,
      });

      it("ranks by fit times the reading's score and shows its flags", async () => {
        expect.hasAssertions();

        const { composer, dataSource, service } = build();

        store(dataSource, [reading("kinder", { score: 0.2 })]);
        composer.compose.mockResolvedValue(
          composedOf(candidate("kinder", 0.8), candidate("fairer", 0.6)),
        );

        const { candidates } = await service.syntax({ description: "gentle" });

        expect(candidates.map(({ form }) => form)).toStrictEqual([
          "fairer",
          "kinder",
        ]);
        expect(candidates[1]?.scores).toStrictEqual({
          combined: 0.8 * 0.2,
          fit: 0.8,
          score: 0.2,
        });
        expect(candidates[1]?.flags.partOfSpeechMatches).toBe(true);
        expect(candidates[0]?.flags.partOfSpeechMatches).toBeNull();
      });

      it("hides a reading that breaks spelling and keeps an existing word with a new sense", async () => {
        expect.hasAssertions();

        const { composer, dataSource, service } = build();

        store(dataSource, [
          reading("kinder", { breaksSpelling: true }),
          reading("unkind", { newSense: true, wordId: "w1" }),
        ]);
        composer.compose.mockResolvedValue(
          composedOf(
            candidate("unkind", 0.9, { attested: true }),
            candidate("kinder", 0.8),
            candidate("fairer", 0.6),
          ),
        );

        const { candidates, eligible } = await service.syntax({
          description: "gentle",
        });

        expect(candidates.map(({ form }) => form)).toStrictEqual([
          "unkind",
          "fairer",
        ]);
        expect(candidates[0]).toMatchObject({
          flags: { newSense: true },
          wordId: "w1",
        });
        expect(eligible).toBe(2);
      });
    });

    it("cuts to the limit, says so, renumbers from 1 and comments on exactly those shown", async () => {
      expect.hasAssertions();

      const { comment, composer, service } = build();

      composer.compose.mockResolvedValue(COMPOSED);

      const result = await service.syntax({
        description: "gentle",
        includeDictionary: false,
        limit: 1,
      });

      expect(
        result.candidates.map(({ form, rank }) => [form, rank]),
      ).toStrictEqual([["kinder", 1]]);
      expect(result).toMatchObject({ eligible: 2, truncated: true });
      expect(comment).toHaveBeenCalledExactlyOnceWith({
        candidates: [expect.objectContaining({ rank: 2 })],
        description: "gentle",
        limit: 1,
      });
    });

    it("answers none-left, with no commentary request, when every candidate is dropped", async () => {
      expect.hasAssertions();

      const { comment, composer, service } = build();

      composer.compose.mockResolvedValue(
        composedOf(
          candidate("unkind", 0.9, { attested: true }),
          candidate("unnew", 0.7, { blocked: true }),
        ),
      );

      const result = await service.syntax({
        description: "gentle",
        includeDictionary: false,
      });

      expect(result).toMatchObject({
        blocked: ["unnew"],
        candidates: [],
        composed: 2,
        eligible: 0,
        meaningJudged: true,
        reason: "none-left",
      });
      expect(comment).not.toHaveBeenCalled();
    });
  });

  describe("commentary", () => {
    it("carries each candidate's rationale and commentary and the model that wrote them", async () => {
      expect.hasAssertions();

      const { composer, service } = build();

      composer.compose.mockResolvedValue(
        composedOf(candidate("kinder", 0.8), candidate("fairer", 0.6)),
      );

      const result = await service.syntax({ description: "gentle" });

      expect(
        result.candidates.map(({ commentary, rationale }) => [
          rationale,
          commentary,
        ]),
      ).toStrictEqual([
        ["Rationale 0.", "Commentary 0."],
        ["Rationale 1.", "Commentary 1."],
      ]);
      expect(result).toMatchObject({ model: "model", version: "version" });
    });

    it("lists a candidate the model gave nothing for, with the reason", async () => {
      expect.hasAssertions();

      const { comment, composer, service } = build();

      composer.compose.mockResolvedValue(
        composedOf(candidate("kinder", 0.8), candidate("fairer", 0.6)),
      );
      comment.mockResolvedValue({
        ...commentaryFor(1),
        failed: [{ candidate: 1, reason: "The reply gave nothing" }],
      });

      const result = await service.syntax({ description: "gentle" });

      expect(
        result.candidates.map(({ commentary, commentaryFailure }) => [
          commentary,
          commentaryFailure,
        ]),
      ).toStrictEqual([
        ["Commentary 0.", null],
        [null, "The reply gave nothing"],
      ]);
    });

    it("lists the candidates without commentary, and says why, when the model fails", async () => {
      expect.hasAssertions();

      const { comment, composer, service } = build();

      composer.compose.mockResolvedValue(composedOf(candidate("kinder", 0.8)));
      comment.mockRejectedValue(
        new RankingModelError(new Error("provider unavailable")),
      );

      const result = await service.syntax({ description: "gentle" });

      expect(result).toMatchObject({
        model: null,
        notes: [`${SYNTAX_NOTES.commentaryFailed}: provider unavailable`],
        quotaExhausted: false,
        reason: null,
        version: null,
      });
      expect(result.candidates).toMatchObject([
        { commentary: null, commentaryFailure: null, form: "kinder" },
      ]);
    });

    it("names a spent quota and joins it with the notes of an earlier step", async () => {
      expect.hasAssertions();

      const { comment, composer, service } = build();

      composer.compose
        .mockRejectedValueOnce(new RankingModelError(new Error("down")))
        .mockResolvedValueOnce(composedOf(candidate("kinder", 0.8)));
      comment.mockRejectedValue(
        new RankingModelError(new DailyQuotaExhaustedError(50)),
      );

      await expect(
        service.syntax({ description: "gentle" }),
      ).resolves.toMatchObject({
        notes: [
          `${SYNTAX_NOTES.meaningFailed}: down`,
          SYNTAX_NOTES.commentaryQuota,
        ],
        quotaExhausted: true,
      });
    });

    it("types an unset generation model as a configuration error", async () => {
      const { comment, composer, service } = build();

      composer.compose.mockResolvedValue(composedOf(candidate("kinder", 0.8)));
      comment.mockRejectedValue(
        new RankingConfigurationError(new ZodError([])),
      );

      await expect(service.syntax({ description: "gentle" })).rejects.toThrow(
        SyntaxConfigurationError,
      );
    });

    it("lets a failure that is not the model's through", async () => {
      const { comment, composer, service } = build();

      composer.compose.mockResolvedValue(composedOf(candidate("kinder", 0.8)));
      comment.mockRejectedValue(new Error("bug"));

      await expect(service.syntax({ description: "gentle" })).rejects.toThrow(
        "bug",
      );
    });
  });
});
