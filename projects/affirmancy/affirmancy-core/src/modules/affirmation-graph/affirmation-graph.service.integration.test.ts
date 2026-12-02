import { createMock } from "@golevelup/ts-vitest";
import { EntityNotFoundError } from "typeorm";
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";

import {
  AFFIRMANCY_DATABASE_MIGRATIONS,
  DATABASE_ENTITIES,
  GenerationRun,
  GenerationService,
  GrammarService,
  GrammaticalCombination,
  Subject,
  SubjectService,
} from "@codebase/affirmancy-db";
import { InferenceService } from "@codebase/inference";
import { LoggerModule } from "@codebase/observability";
import { startDatabaseTestingModule } from "@codebase/persistence/testing";
import { overrideEnvironment } from "@codebase/testing";

import {
  generatedAffirmationsSchema,
  validationResultSchema,
} from "../prompt/prompt.constants";
import { PromptService } from "../prompt/prompt.service";
import { ResearchGraphService } from "../research-graph/research-graph.service";
import { NoSourcesError } from "../research/research.constants";
import { ResearchService } from "../research/research.service";

import { AFFIRMATION_RETRY_DELAY } from "./affirmation-graph.constants";
import { AffirmationGraphService } from "./affirmation-graph.service";

import type { ResearchSource } from "../research/research.types";
import type { RetryDelay } from "./affirmation-graph.types";
import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { DeepMocked } from "@golevelup/ts-vitest";
import type { EntityManager } from "typeorm";

const STARTUP_TIMEOUT_MILLISECONDS = 120_000;
const MODEL = "test/model";
const UNKNOWN_ID = "00000000-0000-7000-8000-000000000000";

const ANALYSIS_USAGE = {
  inputTokens: 1200,
  outputTokens: 340,
  totalTokens: 1540,
};
const GENERATION_USAGE = {
  inputTokens: 800,
  outputTokens: 120,
  totalTokens: 920,
};
const VALIDATION_USAGE = {
  inputTokens: 200,
  outputTokens: 20,
  totalTokens: 220,
};

const SOURCES: ResearchSource[] = [
  {
    extractor: "readability",
    position: 1,
    text: "The head holds the senses.",
    title: "Head",
    url: "https://a.test/head",
  },
];

interface StoredAffirmation {
  position: number;
  text: string;
}

interface StoredCall {
  count: number;
  stage: string;
  tier: string;
}

interface StoredValidation {
  attempt: number;
  criterion: string;
  position: number;
  reason: null | string;
  valid: boolean;
}

let database: DatabaseTestingModule;
let inference: DeepMocked<InferenceService>;
let research: DeepMocked<ResearchService>;
let service: AffirmationGraphService;
const retryDelay = vi.fn<RetryDelay>();
let headSubjectId: string;
let combinationIds: string[];

/** Queues the model's answers in the order the graph asks: write, then grammar and subject per affirmation. */
function answer(
  ...results: ReturnType<typeof verdict | typeof written>[]
): void {
  for (const result of results) {
    inference.generateStructured.mockResolvedValueOnce(result);
  }
}

/** An affirmation is kept when it has verdicts and every one is valid. */
async function keptAffirmations(
  runId: string,
): Promise<readonly StoredAffirmation[]> {
  return rows(
    `SELECT a.position::int, a.text FROM affirmancy.affirmations AS a
     WHERE a.run_id = $1
       AND EXISTS (SELECT 1 FROM affirmancy.affirmation_validations AS v WHERE v.affirmation_id = a.id)
       AND NOT EXISTS (SELECT 1 FROM affirmancy.affirmation_validations AS v WHERE v.affirmation_id = a.id AND NOT v.valid)
     ORDER BY a.position`,
    runId,
  );
}

async function latestRun(): Promise<GenerationRun> {
  return database
    .repository(GenerationRun)
    .findOneOrFail({ order: { createdAt: "DESC" }, where: {} });
}

/** `count` passing verdicts, the answer to `count` validator calls. */
function passes(count: number): ReturnType<typeof verdict>[] {
  return Array.from({ length: count }, () => verdict(true));
}

async function rows<Row>(
  query: string,
  runId: string,
): Promise<readonly Row[]> {
  return database.dataSource.query(query, [runId]);
}

async function storedAffirmations(
  runId: string,
): Promise<readonly StoredAffirmation[]> {
  return rows(
    `SELECT position::int, text FROM affirmancy.affirmations WHERE run_id = $1 ORDER BY position`,
    runId,
  );
}

async function storedCalls(runId: string): Promise<readonly StoredCall[]> {
  return rows(
    `SELECT stage::text, tier::text, count(*)::int AS count
     FROM affirmancy.language_model_calls WHERE run_id = $1
     GROUP BY stage, tier ORDER BY stage::text`,
    runId,
  );
}

async function storedDocumentKinds(
  runId: string,
): Promise<readonly { kind: string; text: string }[]> {
  return rows(
    `SELECT kind::text, text FROM affirmancy.run_documents WHERE run_id = $1 ORDER BY kind::text`,
    runId,
  );
}

async function storedValidations(
  runId: string,
): Promise<readonly StoredValidation[]> {
  return rows(
    `SELECT a.position::int, v.attempt::int, v.criterion::text, v.valid, v.reason
     FROM affirmancy.affirmation_validations AS v
     JOIN affirmancy.affirmations AS a ON a.id = v.affirmation_id
     WHERE a.run_id = $1 ORDER BY a.position, v.attempt, v.criterion`,
    runId,
  );
}

/** What a validator answers. */
function verdict(
  valid: boolean,
  reason?: string,
): {
  output: { reason?: string | undefined; valid: boolean };
  usage: typeof VALIDATION_USAGE;
} {
  return { output: { reason, valid }, usage: VALIDATION_USAGE };
}

/** The waits between attempts, in the order they were asked for. */
function waitedMilliseconds(): number[] {
  return retryDelay.mock.calls.map(([milliseconds]) => milliseconds);
}

/** What the creative model answers: the affirmations it wrote. */
function written(...affirmations: string[]): {
  output: { affirmations: string[] };
  usage: typeof GENERATION_USAGE;
} {
  return { output: { affirmations }, usage: GENERATION_USAGE };
}

describe(AffirmationGraphService, () => {
  beforeAll(async (): Promise<void> => {
    inference = createMock<InferenceService>();
    research = createMock<ResearchService>();
    database = await startDatabaseTestingModule({
      entities: [...DATABASE_ENTITIES],
      imports: [LoggerModule],
      migrations: [...AFFIRMANCY_DATABASE_MIGRATIONS],
      project: "affirmancy",
      providers: [
        AffirmationGraphService,
        GenerationService,
        GrammarService,
        PromptService,
        ResearchGraphService,
        SubjectService,
        { provide: InferenceService, useValue: inference },
        { provide: ResearchService, useValue: research },
        {
          provide: AFFIRMATION_RETRY_DELAY,
          useValue: retryDelay,
        },
      ],
    });
    service = database.module.get(AffirmationGraphService);
    await database.dataSource.transaction(
      async (entityManager: EntityManager) => {
        await database.module.get(GrammarService).seed(entityManager);
        const subjects = database.module.get(SubjectService);
        await subjects.seed(entityManager);
        await subjects.seedSubjects(entityManager, "body-region", [
          { name: "Head", order: 1, slug: "head" },
        ]);
      },
    );
    const head = await database
      .repository(Subject)
      .findOneByOrFail({ slug: "head" });
    headSubjectId = head.id;
    const combinations = await database
      .repository(GrammaticalCombination)
      .find({ order: { id: "ASC" } });
    combinationIds = combinations.map(({ id }) => id);
  }, STARTUP_TIMEOUT_MILLISECONDS);

  beforeEach(() => {
    overrideEnvironment({ OPENROUTER_MODEL: MODEL });
    retryDelay.mockReset();
    retryDelay.mockResolvedValue(undefined);
    inference.generate.mockReset();
    inference.generateStructured.mockReset();
    research.gatherSources.mockReset();
    research.renderSources.mockReset();
    research.requireSearxng.mockReset();
    research.requireSearxng.mockResolvedValue(undefined);
    research.gatherSources.mockResolvedValue(SOURCES);
    research.renderSources.mockReturnValue("rendered sources");
    inference.generate
      .mockResolvedValueOnce({
        output: "the source analysis",
        usage: ANALYSIS_USAGE,
      })
      .mockResolvedValueOnce({ output: "the document", usage: ANALYSIS_USAGE })
      .mockResolvedValueOnce({
        output: "the document analysis",
        usage: ANALYSIS_USAGE,
      });
  });

  afterAll(async (): Promise<void> => {
    await database.close();
  }, STARTUP_TIMEOUT_MILLISECONDS);

  describe("run", () => {
    it("stores a combination that passes on the first attempt, with its documents, verdicts and calls", async () => {
      expect.hasAssertions();

      answer(
        written("✨ I begin anew.", "I welcome the day!", "I am steady"),
        ...passes(6),
      );

      const result = await service.run(headSubjectId, {
        combinationIds: combinationIds.slice(0, 1),
      });
      const run = await latestRun();

      expect(run).toMatchObject({
        failureMessage: null,
        id: result.runId,
        kind: "affirmations",
        status: "succeeded",
      });
      expect(result.outcomes).toStrictEqual([
        {
          attempts: 1,
          combinationId: combinationIds[0],
          exhausted: false,
          keptCount: 3,
          rejectedCount: 0,
        },
      ]);
      expect(result.validationFailures).toStrictEqual([]);
      expect(result.tokenUsage).toStrictEqual({
        inputTokens: 3 * 1200 + 800 + 6 * 200,
        outputTokens: 3 * 340 + 120 + 6 * 20,
        totalTokens: 3 * 1540 + 920 + 6 * 220,
      });
      expect(waitedMilliseconds()).toStrictEqual([]);

      await expect(storedAffirmations(result.runId)).resolves.toStrictEqual([
        { position: 1, text: "I begin anew" },
        { position: 2, text: "I welcome the day!" },
        { position: 3, text: "I am steady" },
      ]);
      await expect(keptAffirmations(result.runId)).resolves.toHaveLength(3);
      await expect(storedValidations(result.runId)).resolves.toStrictEqual([
        {
          attempt: 1,
          criterion: "grammar",
          position: 1,
          reason: null,
          valid: true,
        },
        {
          attempt: 1,
          criterion: "subject",
          position: 1,
          reason: null,
          valid: true,
        },
        {
          attempt: 1,
          criterion: "grammar",
          position: 2,
          reason: null,
          valid: true,
        },
        {
          attempt: 1,
          criterion: "subject",
          position: 2,
          reason: null,
          valid: true,
        },
        {
          attempt: 1,
          criterion: "grammar",
          position: 3,
          reason: null,
          valid: true,
        },
        {
          attempt: 1,
          criterion: "subject",
          position: 3,
          reason: null,
          valid: true,
        },
      ]);
      await expect(storedDocumentKinds(result.runId)).resolves.toStrictEqual([
        { kind: "affirmations", text: "the document" },
        { kind: "document_analysis", text: "the document analysis" },
        { kind: "source_analysis", text: "the source analysis" },
      ]);
      await expect(storedCalls(result.runId)).resolves.toStrictEqual([
        { count: 1, stage: "analyze_document", tier: "analytical" },
        { count: 1, stage: "analyze_sources", tier: "analytical" },
        { count: 1, stage: "generate_affirmations", tier: "creative" },
        { count: 1, stage: "generate_document", tier: "generative" },
        { count: 3, stage: "validate_grammar", tier: "validator" },
        { count: 3, stage: "validate_subject", tier: "validator" },
      ]);
    });

    it("walks the pipeline in order with the prompts the Python pipeline used", async () => {
      expect.hasAssertions();

      answer(
        written("I begin anew", "I am steady", "I am whole"),
        ...passes(6),
      );

      await service.run(headSubjectId, {
        combinationIds: combinationIds.slice(0, 1),
      });

      const prompts = database.module.get(PromptService);
      const subject = { category: { name: "Body Region" }, name: "Head" };

      expect(inference.generate.mock.calls).toStrictEqual([
        [
          "analytical",
          prompts.affirmationsAnalyzeSources({
            sources: "rendered sources",
            subject,
          }),
        ],
        [
          "generative",
          prompts.affirmationsGenerateDocument({
            sourceAnalysis: "the source analysis",
            subject,
          }),
        ],
        [
          "analytical",
          prompts.affirmationsAnalyzeDocument({
            document: "the document",
            subject,
          }),
        ],
      ]);
      expect(
        inference.generateStructured.mock.calls.map(([tier, schema]) => [
          tier,
          schema,
        ]),
      ).toStrictEqual([
        ["creative", generatedAffirmationsSchema],
        ...Array.from({ length: 6 }, () => [
          "validator",
          validationResultSchema,
        ]),
      ]);

      const generationInput = (
        inference.generateStructured.mock.calls[0] ?? []
      )[2];
      const grammarInput = (
        inference.generateStructured.mock.calls[1] ?? []
      )[2];
      const subjectInput = (
        inference.generateStructured.mock.calls[2] ?? []
      )[2];

      expect(JSON.stringify(generationInput)).toContain(
        "the document analysis",
      );
      expect(JSON.stringify(grammarInput)).toContain("I begin anew");
      expect(JSON.stringify(subjectInput)).toContain("I begin anew");
      expect(JSON.stringify(subjectInput)).toContain("the document");
    });

    it("retries only for the missing affirmations, keeps the passing ones, and never keeps more than three", async () => {
      expect.hasAssertions();

      answer(
        written("I am strong", "I was strong", "I am calm"),
        verdict(true),
        verdict(true),
        verdict(false, "The verb is in the past tense"),
        verdict(true),
        verdict(true),
        verdict(true),
        // The second attempt is asked for one more, and writes three: only
        // the first is used, so the other two are never stored or checked.
        written("I am steady", "I am whole", "I am free"),
        verdict(true),
        verdict(true),
      );

      const result = await service.run(headSubjectId, {
        combinationIds: combinationIds.slice(0, 1),
      });

      expect(result.outcomes).toStrictEqual([
        {
          attempts: 2,
          combinationId: combinationIds[0],
          exhausted: false,
          keptCount: 3,
          rejectedCount: 1,
        },
      ]);
      expect(result.validationFailures).toHaveLength(1);
      expect(result.validationFailures[0]).toMatch(
        /^\[.+\] 'I was strong': The verb is in the past tense$/,
      );
      expect(waitedMilliseconds()).toStrictEqual([1000]);

      await expect(storedAffirmations(result.runId)).resolves.toStrictEqual([
        { position: 1, text: "I am strong" },
        { position: 2, text: "I was strong" },
        { position: 3, text: "I am calm" },
        { position: 4, text: "I am steady" },
      ]);
      await expect(keptAffirmations(result.runId)).resolves.toStrictEqual([
        { position: 1, text: "I am strong" },
        { position: 3, text: "I am calm" },
        { position: 4, text: "I am steady" },
      ]);

      const validations = await storedValidations(result.runId);

      expect(validations.filter(({ attempt }) => attempt === 1)).toHaveLength(
        6,
      );
      expect(validations.filter(({ attempt }) => attempt === 2)).toHaveLength(
        2,
      );
      expect(validations).toContainEqual({
        attempt: 1,
        criterion: "grammar",
        position: 2,
        reason: "The verb is in the past tense",
        valid: false,
      });
      await expect(storedCalls(result.runId)).resolves.toContainEqual({
        count: 2,
        stage: "generate_affirmations",
        tier: "creative",
      });

      const finished = await latestRun();

      expect(finished.status).toBe("succeeded");
    });

    it("rejects an affirmation that fails the subject check even when its grammar passes", async () => {
      expect.hasAssertions();

      answer(
        written("I am the head", "I am the face", "I am the brow"),
        verdict(true),
        verdict(false, "It names the heart"),
        ...passes(4),
        written("I am the crown"),
        ...passes(2),
      );

      const result = await service.run(headSubjectId, {
        combinationIds: combinationIds.slice(0, 1),
      });
      const validations = await storedValidations(result.runId);

      expect(validations.slice(0, 2)).toStrictEqual([
        {
          attempt: 1,
          criterion: "grammar",
          position: 1,
          reason: null,
          valid: true,
        },
        {
          attempt: 1,
          criterion: "subject",
          position: 1,
          reason: "It names the heart",
          valid: false,
        },
      ]);
      expect(validations.filter(({ valid }) => !valid)).toHaveLength(1);
      await expect(keptAffirmations(result.runId)).resolves.toStrictEqual([
        { position: 2, text: "I am the face" },
        { position: 3, text: "I am the brow" },
        { position: 4, text: "I am the crown" },
      ]);
    });

    it("retries when the model writes nothing", async () => {
      expect.hasAssertions();

      answer(
        written(),
        written("I begin anew", "I am steady", "I am whole"),
        ...passes(6),
      );

      const result = await service.run(headSubjectId, {
        combinationIds: combinationIds.slice(0, 1),
      });

      expect(result.outcomes[0]).toMatchObject({
        attempts: 2,
        exhausted: false,
        keptCount: 3,
      });
      expect(result.validationFailures).toHaveLength(1);
      expect(result.validationFailures[0]).toMatch(
        /^\[.+\] no affirmations were written$/,
      );
      expect(waitedMilliseconds()).toStrictEqual([1000]);
    });

    it("retries for the shortfall when the model writes fewer than are wanted", async () => {
      expect.hasAssertions();

      answer(
        written("I begin anew", "I am steady"),
        ...passes(4),
        written("I am whole", "I am free"),
        ...passes(2),
      );

      const result = await service.run(headSubjectId, {
        combinationIds: combinationIds.slice(0, 1),
      });

      expect(result.outcomes[0]).toMatchObject({
        attempts: 2,
        exhausted: false,
        keptCount: 3,
      });
      expect(result.validationFailures).toHaveLength(1);
      expect(result.validationFailures[0]).toMatch(
        /^\[.+\] 2 of 3 wanted affirmations were written$/,
      );
      await expect(storedAffirmations(result.runId)).resolves.toStrictEqual([
        { position: 1, text: "I begin anew" },
        { position: 2, text: "I am steady" },
        { position: 3, text: "I am whole" },
      ]);
    });

    it("drops an affirmation that cleans to nothing and counts it toward the shortfall", async () => {
      expect.hasAssertions();

      answer(
        written("✨✨", "I begin anew", "I am steady", "I am whole"),
        ...passes(6),
      );

      const result = await service.run(headSubjectId, {
        combinationIds: combinationIds.slice(0, 1),
      });

      await expect(storedAffirmations(result.runId)).resolves.toStrictEqual([
        { position: 1, text: "I begin anew" },
        { position: 2, text: "I am steady" },
        { position: 3, text: "I am whole" },
      ]);

      inference.generate
        .mockResolvedValueOnce({ output: "a", usage: ANALYSIS_USAGE })
        .mockResolvedValueOnce({ output: "b", usage: ANALYSIS_USAGE })
        .mockResolvedValueOnce({ output: "c", usage: ANALYSIS_USAGE });
      answer(
        written("✨✨", "...", "   "),
        written("I begin anew", "I am steady", "I am whole"),
        ...passes(6),
      );

      const second = await service.run(headSubjectId, {
        combinationIds: combinationIds.slice(0, 1),
      });

      expect(second.outcomes[0]).toMatchObject({ attempts: 2, keptCount: 3 });
      expect(second.validationFailures[0]).toMatch(
        /no affirmations were written$/,
      );
      await expect(storedAffirmations(second.runId)).resolves.toHaveLength(3);
    });

    it("gives up on a combination after six attempts, keeps every rejection, and still completes the run", async () => {
      expect.hasAssertions();

      for (let attempt = 1; attempt <= 6; attempt += 1) {
        answer(
          written(
            `I am one ${attempt}`,
            `I am two ${attempt}`,
            `I am three ${attempt}`,
          ),
          ...Array.from({ length: 3 }, () => [
            verdict(true),
            verdict(false, "Not about the head"),
          ]).flat(),
        );
      }

      const result = await service.run(headSubjectId, {
        combinationIds: combinationIds.slice(0, 1),
      });

      expect(result.outcomes).toStrictEqual([
        {
          attempts: 6,
          combinationId: combinationIds[0],
          exhausted: true,
          keptCount: 0,
          rejectedCount: 18,
        },
      ]);
      expect(result.validationFailures).toHaveLength(18);
      expect(waitedMilliseconds()).toStrictEqual([
        1000, 2000, 4000, 8000, 10_000,
      ]);

      const stored = await storedAffirmations(result.runId);

      expect(stored.map(({ position }) => position)).toStrictEqual(
        Array.from({ length: 18 }, (_unused, index) => index + 1),
      );
      await expect(keptAffirmations(result.runId)).resolves.toStrictEqual([]);

      const validations = await storedValidations(result.runId);

      expect(validations).toHaveLength(36);
      expect(validations.filter(({ valid }) => !valid)).toHaveLength(18);
      expect(inference.generateStructured).toHaveBeenCalledTimes(42);

      const run = await latestRun();

      expect(run.status).toBe("succeeded");
      expect(run.failureMessage).toBeNull();
    });

    it("runs every combination, one after the other, when none is chosen", async () => {
      expect.hasAssertions();

      for (const combinationId of combinationIds) {
        answer(
          written(`I am ${combinationId}`, "I am steady", "I am whole"),
          ...passes(6),
        );
      }

      const result = await service.run(headSubjectId);

      expect(
        result.outcomes.map(({ combinationId }) => combinationId),
      ).toStrictEqual(combinationIds);
      expect(
        result.outcomes.every(
          ({ attempts, exhausted }) => attempts === 1 && !exhausted,
        ),
      ).toBe(true);
      await expect(storedAffirmations(result.runId)).resolves.toHaveLength(
        combinationIds.length * 3,
      );
    });

    it("stores no run when no combination is chosen", async () => {
      expect.hasAssertions();

      const before = await database.repository(GenerationRun).count();

      await expect(
        service.run(headSubjectId, { combinationIds: [] }),
      ).rejects.toThrow("No grammatical combination was chosen");
      expect(inference.generate).not.toHaveBeenCalled();
      await expect(database.repository(GenerationRun).count()).resolves.toBe(
        before,
      );
    });

    it("stores no run when a chosen combination does not exist, and names it", async () => {
      expect.hasAssertions();

      const before = await database.repository(GenerationRun).count();

      await expect(
        service.run(headSubjectId, {
          combinationIds: [combinationIds[0] ?? "", UNKNOWN_ID],
        }),
      ).rejects.toThrow(`Unknown grammatical combination ids: ${UNKNOWN_ID}`);
      await expect(database.repository(GenerationRun).count()).resolves.toBe(
        before,
      );
    });

    it("keeps the original error when marking the run failed fails too", async () => {
      expect.hasAssertions();

      inference.generateStructured.mockRejectedValueOnce(
        new Error("model unavailable"),
      );
      vi.spyOn(
        database.module.get(GenerationService),
        "failRun",
      ).mockRejectedValueOnce(new Error("database down"));

      await expect(
        service.run(headSubjectId, {
          combinationIds: combinationIds.slice(0, 1),
        }),
      ).rejects.toThrow("model unavailable");
      await expect(latestRun()).resolves.toMatchObject({ status: "running" });
    });

    it("stores a failed run with its failure and keeps what was stored when a model call fails", async () => {
      expect.hasAssertions();

      answer(written("I am strong", "I am calm", "I am free"), verdict(true));
      inference.generateStructured.mockRejectedValueOnce(
        new Error("model unavailable"),
      );

      await expect(
        service.run(headSubjectId, {
          combinationIds: combinationIds.slice(0, 1),
        }),
      ).rejects.toThrow("model unavailable");

      const run = await latestRun();

      expect(run).toMatchObject({
        failureMessage: "model unavailable",
        status: "failed",
      });
      await expect(storedAffirmations(run.id)).resolves.toHaveLength(3);
      await expect(storedDocumentKinds(run.id)).resolves.toHaveLength(3);
      await expect(storedValidations(run.id)).resolves.toHaveLength(1);
    });

    it("stores a failure that is not an Error by its text", async () => {
      expect.hasAssertions();

      // LangGraph cannot carry a thrown primitive, so the non-Error is an object.
      const notAnError = { toString: (): string => "quota exhausted" };
      inference.generateStructured.mockRejectedValueOnce(notAnError);

      await expect(
        service.run(headSubjectId, {
          combinationIds: combinationIds.slice(0, 1),
        }),
      ).rejects.toBe(notAnError);

      const finished = await latestRun();

      expect(finished.failureMessage).toBe("quota exhausted");
    });

    it("stores a failed run when no source could be read", async () => {
      expect.hasAssertions();

      research.gatherSources.mockRejectedValue(new NoSourcesError("the query"));

      await expect(service.run(headSubjectId)).rejects.toThrow(NoSourcesError);
      await expect(latestRun()).resolves.toMatchObject({
        failureMessage: "No content could be extracted for query: the query",
        status: "failed",
      });
    });

    it("stores no run when the search server is down", async () => {
      expect.hasAssertions();

      research.requireSearxng.mockRejectedValue(new Error("run searxng:up"));

      const before = await database.repository(GenerationRun).count();

      await expect(service.run(headSubjectId)).rejects.toThrow(
        "run searxng:up",
      );
      await expect(database.repository(GenerationRun).count()).resolves.toBe(
        before,
      );
    });

    it("stores no run for a subject that does not exist", async () => {
      expect.hasAssertions();

      const before = await database.repository(GenerationRun).count();

      await expect(service.run(UNKNOWN_ID)).rejects.toThrow(
        EntityNotFoundError,
      );
      await expect(database.repository(GenerationRun).count()).resolves.toBe(
        before,
      );
    });

    it("makes a new run on a re-run and leaves the first as it was", async () => {
      expect.hasAssertions();

      answer(
        written("I begin anew", "I am steady", "I am whole"),
        ...passes(6),
      );

      const first = await service.run(headSubjectId, {
        combinationIds: combinationIds.slice(0, 1),
      });

      inference.generate
        .mockResolvedValueOnce({ output: "again", usage: ANALYSIS_USAGE })
        .mockResolvedValueOnce({ output: "again", usage: ANALYSIS_USAGE })
        .mockResolvedValueOnce({ output: "again", usage: ANALYSIS_USAGE });
      answer(
        written("I begin again", "I am steady", "I am whole"),
        ...passes(6),
      );

      const second = await service.run(headSubjectId, {
        combinationIds: combinationIds.slice(0, 1),
      });

      expect(second.runId).not.toBe(first.runId);
      await expect(storedAffirmations(first.runId)).resolves.toHaveLength(3);
      await expect(storedAffirmations(second.runId)).resolves.toMatchObject([
        { position: 1, text: "I begin again" },
        { position: 2 },
        { position: 3 },
      ]);
    });
  });
});
