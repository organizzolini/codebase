import { createMock } from "@golevelup/ts-vitest";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";

import {
  AFFIRMANCY_DATABASE_MIGRATIONS,
  Color,
  DATABASE_ENTITIES,
  SubjectService,
} from "@codebase/affirmancy-db";
import {
  CheckpointerModule,
  InferenceService,
  ThreadModule,
} from "@codebase/inference";
import { LoggerModule } from "@codebase/observability";
import { startDatabaseTestingModule } from "@codebase/persistence/testing";

import { PromptService } from "../prompt/prompt.service";
import { NoSourcesError } from "../research-graph/modules/research/research.constants";
import { ResearchService } from "../research-graph/modules/research/research.service";
import { ResearchGraphService } from "../research-graph/research-graph.service";
import { ThreadsService } from "../threads/threads.service";

import { ReferenceDocumentService } from "./reference-document.service";

import type { ResearchSource } from "../research-graph/modules/research/research.types";
import type { SubjectReference } from "@codebase/affirmancy-db";
import type { DatabaseTestingModule } from "@codebase/persistence/testing";
import type { DeepMocked } from "@golevelup/ts-vitest";
import type { EntityManager } from "typeorm";

const STARTUP_TIMEOUT_MILLISECONDS = 120_000;
const UNKNOWN_ID = "00000000-0000-7000-8000-000000000000";
const USAGE = { inputTokens: 1200, outputTokens: 340, totalTokens: 1540 };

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

let database: DatabaseTestingModule;
let history: ThreadsService;
let inference: DeepMocked<InferenceService>;
let research: DeepMocked<ResearchService>;
let service: ReferenceDocumentService;
let headSubject: SubjectReference;

describe(ReferenceDocumentService, () => {
  beforeAll(async (): Promise<void> => {
    inference = createMock<InferenceService>();
    research = createMock<ResearchService>();
    database = await startDatabaseTestingModule({
      entities: [...DATABASE_ENTITIES],
      imports: [
        LoggerModule,
        CheckpointerModule.forRoot({ project: "affirmancy" }),
        ThreadModule.forRoot({ project: "affirmancy" }),
      ],
      migrations: [...AFFIRMANCY_DATABASE_MIGRATIONS],
      project: "affirmancy",
      providers: [
        PromptService,
        ReferenceDocumentService,
        ResearchGraphService,
        ThreadsService,
        SubjectService,
        { provide: InferenceService, useValue: inference },
        { provide: ResearchService, useValue: research },
      ],
    });
    service = database.module.get(ReferenceDocumentService);
    history = database.module.get(ThreadsService);
    await database.dataSource.transaction(
      async (entityManager: EntityManager) => {
        const subjects = database.module.get(SubjectService);
        await subjects.seedSubjects(entityManager, { entity: Color }, [
          { emoji: "🙂", name: "Head", rank: 1, slug: "head" },
        ]);
      },
    );
    const head = await database
      .repository(Color)
      .findOneByOrFail({ slug: "head" });

    headSubject = { subjectId: head.id, subjectType: "color" };
  }, STARTUP_TIMEOUT_MILLISECONDS);

  beforeEach(() => {
    inference.generate.mockReset();
    research.gatherSources.mockReset();
    research.renderSources.mockReset();
    research.requireSearxng.mockReset();
    research.requireSearxng.mockResolvedValue(undefined);
    research.gatherSources.mockResolvedValue(SOURCES);
    research.renderSources.mockReturnValue("rendered sources");
    inference.generate.mockResolvedValue({
      output: "# Head\n\nActive, receptive, individual.",
      usage: USAGE,
    });
  });

  afterAll(async (): Promise<void> => {
    await database.close();
  }, STARTUP_TIMEOUT_MILLISECONDS);

  describe("run", () => {
    it("returns the document and the thread, which holds the sources, the document and the model call", async () => {
      expect.hasAssertions();

      const { document, threadId, tokenUsage } = await service.run(headSubject);

      expect(document).toBe("# Head\n\nActive, receptive, individual.");
      expect(tokenUsage).toStrictEqual(USAGE);

      const view = await history.viewThread(threadId, {
        includeMessages: true,
      });

      expect(view).toMatchObject({
        documents: [{ text: document, title: "Reference document" }],
        grammars: [],
        kind: "reference",
        sources: "rendered sources",
        status: "completed",
        stepCount: 2,
        subjectId: headSubject.subjectId,
        subjectSlug: "head",
        tokenUsage: USAGE,
      });
      expect(view.steps).toMatchObject([
        {
          modelCalls: [
            {
              answer: document,
              stage: "generate_document",
              tier: "generative",
              usage: USAGE,
            },
          ],
        },
      ]);
    });

    it("researches with the subject's query and writes the document from the rendered sources at the generative tier", async () => {
      expect.hasAssertions();

      await service.run(headSubject);

      const prompts = database.module.get(PromptService);
      const subject = { name: "Head", typeName: "Color" };

      expect(research.gatherSources).toHaveBeenCalledWith(
        prompts.searchSourcesQuery(subject),
      );
      expect(inference.generate).toHaveBeenCalledWith(
        "generative",
        prompts.affirmationsGenerateDocumentFromSources({
          sources: "rendered sources",
          subject,
        }),
      );
    });

    it("lets the failure through when no source could be read, and lists the thread as failed", async () => {
      expect.hasAssertions();

      research.gatherSources.mockRejectedValue(new NoSourcesError("the query"));

      await expect(service.run(headSubject)).rejects.toMatchObject({
        cause: new NoSourcesError("the query"),
        name: "ThreadFailedError",
      });

      const [failed] = await history.listThreads({
        kind: "reference",
        limit: 1,
      });

      expect(failed).toMatchObject({ kind: "reference", status: "failed" });
      await expect(
        history.viewThread(failed?.threadId ?? UNKNOWN_ID),
      ).resolves.toMatchObject({
        documents: [],
        errorMessage: "No content could be extracted for query: the query",
        status: "failed",
      });
    });

    it("keeps the sources saved before a later failure", async () => {
      expect.hasAssertions();

      inference.generate.mockRejectedValue(new Error("model unavailable"));

      await expect(service.run(headSubject)).rejects.toThrow(
        "model unavailable",
      );

      const [failed] = await history.listThreads({
        kind: "reference",
        limit: 1,
      });
      const view = await history.viewThread(failed?.threadId ?? UNKNOWN_ID);

      expect(view).toMatchObject({
        errorMessage: "model unavailable",
        sources: "rendered sources",
        status: "failed",
      });
    });

    it("saves no thread when the search server is down", async () => {
      expect.hasAssertions();

      research.requireSearxng.mockRejectedValue(new Error("run searxng:up"));

      const before = await history.listThreads({ limit: 1000 });

      await expect(service.run(headSubject)).rejects.toThrow("run searxng:up");
      await expect(history.listThreads({ limit: 1000 })).resolves.toHaveLength(
        before.length,
      );
    });

    it("saves no thread for a subject that does not exist", async () => {
      expect.hasAssertions();

      const before = await history.listThreads({ limit: 1000 });

      await expect(
        service.run({ subjectId: UNKNOWN_ID, subjectType: "color" }),
      ).rejects.toThrow(`There is no color with the id ${UNKNOWN_ID}.`);
      await expect(history.listThreads({ limit: 1000 })).resolves.toHaveLength(
        before.length,
      );
    });

    it("makes a new thread on a re-run and leaves the first as it was", async () => {
      expect.hasAssertions();

      const first = await service.run(headSubject);
      const second = await service.run(headSubject);

      expect(second.threadId).not.toBe(first.threadId);
      await expect(history.viewThread(first.threadId)).resolves.toMatchObject({
        sources: "rendered sources",
        status: "completed",
      });
    });
  });
});
