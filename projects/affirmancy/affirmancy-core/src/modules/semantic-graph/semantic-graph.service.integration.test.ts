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
  Subject,
  SubjectService,
} from "@codebase/affirmancy-db";
import { InferenceService } from "@codebase/inference";
import { LoggerModule } from "@codebase/observability";
import { startDatabaseTestingModule } from "@codebase/persistence/testing";
import { overrideEnvironment } from "@codebase/testing";

import { PromptService } from "../prompt/prompt.service";
import { ResearchGraphService } from "../research-graph/research-graph.service";
import { NoSourcesError } from "../research/research.constants";
import { ResearchService } from "../research/research.service";

import { SemanticGraphService } from "./semantic-graph.service";

import type { ResearchSource } from "../research/research.types";
import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { DeepMocked } from "@golevelup/ts-vitest";
import type { EntityManager } from "typeorm";

const STARTUP_TIMEOUT_MILLISECONDS = 120_000;
const MODEL = "test/model";
const UNKNOWN_ID = "00000000-0000-7000-8000-000000000000";

const SOURCES: ResearchSource[] = [
  {
    extractor: "readability",
    position: 1,
    text: "The head holds the senses.",
    title: "Head",
    url: "https://a.test/head",
  },
  {
    extractor: "readability",
    position: 3,
    text: "The crown of the body.",
    title: "Crown",
    url: "https://b.test/crown",
  },
];

interface StoredCall {
  input_tokens: number;
  model: string;
  output_tokens: number;
  stage: string;
  temperature: number;
  tier: string;
  total_tokens: number;
}

let database: DatabaseTestingModule;
let inference: DeepMocked<InferenceService>;
let research: DeepMocked<ResearchService>;
let service: SemanticGraphService;
let headSubjectId: string;

/** The rows of one table that belong to the run, in a stable order. */
async function rowsOf<Row>(
  query: string,
  runId: string,
): Promise<readonly Row[]> {
  return database.dataSource.query(query, [runId]);
}

async function storedRun(runId: string): Promise<GenerationRun> {
  return database
    .repository(GenerationRun)
    .findOneOrFail({ relations: { subject: true }, where: { id: runId } });
}

describe(SemanticGraphService, () => {
  beforeAll(async (): Promise<void> => {
    inference = createMock<InferenceService>();
    research = createMock<ResearchService>();
    database = await startDatabaseTestingModule({
      entities: [...DATABASE_ENTITIES],
      imports: [LoggerModule],
      migrations: [...AFFIRMANCY_DATABASE_MIGRATIONS],
      project: "affirmancy",
      providers: [
        GenerationService,
        PromptService,
        SemanticGraphService,
        ResearchGraphService,
        SubjectService,
        { provide: InferenceService, useValue: inference },
        { provide: ResearchService, useValue: research },
      ],
    });
    service = database.module.get(SemanticGraphService);
    await database.dataSource.transaction(
      async (entityManager: EntityManager) => {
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
  }, STARTUP_TIMEOUT_MILLISECONDS);

  beforeEach(() => {
    overrideEnvironment({ OPENROUTER_MODEL: MODEL });
    inference.generate.mockReset();
    research.gatherSources.mockReset();
    research.renderSources.mockReset();
    research.requireSearxng.mockReset();
    research.requireSearxng.mockResolvedValue(undefined);
    research.gatherSources.mockResolvedValue(SOURCES);
    research.renderSources.mockReturnValue("rendered sources");
    inference.generate.mockResolvedValue({
      output: "# Head\n\nActive, receptive, individual.",
      usage: { inputTokens: 1200, outputTokens: 340, totalTokens: 1540 },
    });
  });

  afterAll(async (): Promise<void> => {
    await database.close();
  }, STARTUP_TIMEOUT_MILLISECONDS);

  describe("run", () => {
    it("stores the run, its sources, its document and its model call, and returns the document", async () => {
      expect.hasAssertions();

      const { document, runId, tokenUsage } = await service.run(headSubjectId);
      const run = await storedRun(runId);

      expect(document).toBe("# Head\n\nActive, receptive, individual.");
      expect(tokenUsage).toStrictEqual({
        inputTokens: 1200,
        outputTokens: 340,
        totalTokens: 1540,
      });
      expect(run).toMatchObject({
        failureMessage: null,
        kind: "semantic",
        status: "succeeded",
        subject: { id: headSubjectId },
      });
      expect(run.finishedAt).toBeInstanceOf(Date);

      await expect(
        rowsOf(
          `SELECT position::int, url, title, text, extractor FROM affirmancy.run_sources WHERE run_id = $1 ORDER BY position`,
          runId,
        ),
      ).resolves.toStrictEqual(SOURCES);
      await expect(
        rowsOf(
          `SELECT kind::text, text FROM affirmancy.run_documents WHERE run_id = $1`,
          runId,
        ),
      ).resolves.toStrictEqual([{ kind: "semantic", text: document }]);
      await expect(
        rowsOf<StoredCall>(
          `SELECT calls.stage::text, calls.tier::text, models.name AS model, calls.temperature::float8,
             calls.input_tokens::int, calls.output_tokens::int, calls.total_tokens::int
           FROM affirmancy.language_model_calls AS calls
           JOIN affirmancy.models AS models ON models.id = calls.model_id
           WHERE calls.run_id = $1`,
          runId,
        ),
      ).resolves.toStrictEqual([
        {
          input_tokens: 1200,
          model: MODEL,
          output_tokens: 340,
          stage: "generate_semantic_document",
          temperature: 0.24,
          tier: "generative",
          total_tokens: 1540,
        },
      ]);
    });

    it("researches with the subject's query and writes the semantic document from the rendered sources at the generative tier", async () => {
      expect.hasAssertions();

      await service.run(headSubjectId);

      const prompts = database.module.get(PromptService);
      const subject = { category: { name: "Body Region" }, name: "Head" };

      expect(research.gatherSources).toHaveBeenCalledWith(
        prompts.searchSourcesQuery(subject),
      );
      expect(inference.generate).toHaveBeenCalledWith(
        "generative",
        prompts.semanticGenerateDocumentFromSources({
          sources: "rendered sources",
          subject,
        }),
      );
    });

    it("stores a failed run with its failure when no source could be read, and rethrows", async () => {
      expect.hasAssertions();

      research.gatherSources.mockRejectedValue(new NoSourcesError("the query"));
      const before = await database.repository(GenerationRun).count();

      await expect(service.run(headSubjectId)).rejects.toThrow(NoSourcesError);

      const runs = await database
        .repository(GenerationRun)
        .find({ order: { createdAt: "DESC" }, take: 1 });
      const [failed] = runs;

      await expect(database.repository(GenerationRun).count()).resolves.toBe(
        before + 1,
      );
      expect(failed).toMatchObject({
        failureMessage: "No content could be extracted for query: the query",
        kind: "semantic",
        status: "failed",
      });
      expect(failed?.finishedAt).toBeInstanceOf(Date);
      await expect(
        rowsOf(
          `SELECT id FROM affirmancy.run_documents WHERE run_id = $1`,
          failed?.id ?? UNKNOWN_ID,
        ),
      ).resolves.toStrictEqual([]);
    });

    it("keeps the original error when marking the run failed fails too", async () => {
      expect.hasAssertions();

      inference.generate.mockRejectedValue(new Error("model unavailable"));
      vi.spyOn(
        database.module.get(GenerationService),
        "failRun",
      ).mockRejectedValueOnce(new Error("database down"));

      await expect(service.run(headSubjectId)).rejects.toThrow(
        "model unavailable",
      );

      const [stranded] = await database
        .repository(GenerationRun)
        .find({ order: { createdAt: "DESC" }, take: 1 });

      expect(stranded?.status).toBe("running");
    });

    it("keeps the sources and calls stored before a later failure", async () => {
      expect.hasAssertions();

      inference.generate.mockRejectedValue(new Error("model unavailable"));

      await expect(service.run(headSubjectId)).rejects.toThrow(
        "model unavailable",
      );

      const [failed] = await database
        .repository(GenerationRun)
        .find({ order: { createdAt: "DESC" }, take: 1 });

      expect(failed).toMatchObject({
        failureMessage: "model unavailable",
        status: "failed",
      });
      await expect(
        rowsOf<{ count: number }>(
          `SELECT count(*)::int AS count FROM affirmancy.run_sources WHERE run_id = $1`,
          failed?.id ?? UNKNOWN_ID,
        ),
      ).resolves.toStrictEqual([{ count: 2 }]);
      await expect(
        rowsOf(
          `SELECT id FROM affirmancy.run_documents WHERE run_id = $1`,
          failed?.id ?? UNKNOWN_ID,
        ),
      ).resolves.toStrictEqual([]);
    });

    it("stores a failure that is not an Error by its text", async () => {
      expect.hasAssertions();

      // LangGraph cannot carry a thrown primitive, so the non-Error is an object.
      const notAnError = { toString: (): string => "quota exhausted" };

      inference.generate.mockRejectedValue(notAnError);

      await expect(service.run(headSubjectId)).rejects.toBe(notAnError);

      const [failed] = await database
        .repository(GenerationRun)
        .find({ order: { createdAt: "DESC" }, take: 1 });

      expect(failed?.failureMessage).toBe("quota exhausted");
    });

    it("stores no run when the search server is down, and fails with its message", async () => {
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

      const first = await service.run(headSubjectId);
      const second = await service.run(headSubjectId);

      expect(second.runId).not.toBe(first.runId);
      await expect(
        rowsOf<{ count: number }>(
          `SELECT count(*)::int AS count FROM affirmancy.run_sources WHERE run_id = $1`,
          first.runId,
        ),
      ).resolves.toStrictEqual([{ count: 2 }]);

      const firstRun = await storedRun(first.runId);
      const secondRun = await storedRun(second.runId);

      expect(firstRun.status).toBe("succeeded");
      expect(secondRun.status).toBe("succeeded");
    });
  });
});
