import { createMock } from "@golevelup/ts-vitest";
import { DataSource } from "typeorm";
import { describe, expect, it, vi } from "vitest";

import { SubjectModule } from "@codebase/affirmancy-db";
import { CheckpointerService } from "@codebase/inference";
import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { PromptService } from "../prompt/prompt.service";
import { NoSourcesError } from "../research/research.constants";
import { ResearchService } from "../research/research.service";

import {
  THREAD_APPLICATION,
  ThreadFailedError,
} from "./research-graph.constants";
import { ResearchGraphService } from "./research-graph.service";

import type { ResearchSource } from "../research/research.types";
import type { ResearchState } from "./research-graph.types";
import type { DeepMocked } from "@golevelup/ts-vitest";

const SUBJECT_REFERENCE = {
  subjectId: "subject-1",
  subjectType: "tarot-card",
} as const;
const SUBJECT = { name: "The Fool", typeName: "Tarot Card" };
const SOURCES: ResearchSource[] = [
  {
    extractor: "readability",
    position: 2,
    text: "The Fool begins the journey.",
    title: "The Fool",
    url: "https://a.test/fool",
  },
];

interface Built {
  checkpointer: DeepMocked<CheckpointerService>;
  prompts: DeepMocked<PromptService>;
  research: DeepMocked<ResearchService>;
  service: ResearchGraphService;
}

const moduleOptions = {
  imports: [SubjectModule],
  mocks: [CheckpointerService, DataSource, PromptService, ResearchService],
};

async function build(): Promise<Built> {
  const { instance, mock } = await buildTestingModule(
    ResearchGraphService,
    moduleOptions,
  );

  return {
    checkpointer: mock(CheckpointerService),
    prompts: mock(PromptService),
    research: mock(ResearchService),
    service: instance,
  };
}

function stateOf(): ResearchState {
  return {
    modelCalls: [],
    query: "",
    sources: "",
    subject: SUBJECT,
    subjectId: "subject-1",
    subjectType: "tarot-card",
    threadId: "thread-1",
    tokenUsage: { inputTokens: 0, outputTokens: 0, totalTokens: 0 },
  };
}

describe(ResearchGraphService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      ResearchGraphService,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(ResearchGraphService);
  });

  it("sets logger context", async () => {
    expect.hasAssertions();

    await expectLoggerContext(ResearchGraphService, moduleOptions);
  });

  describe("invokeThread", () => {
    const THREAD_ID = "4b1f6f0e-6a53-4c43-a1c1-0f3d2f5b7a11";

    it("returns what the invocation resolves with", async () => {
      expect.hasAssertions();

      const built = await build();

      await expect(
        built.service.invokeThread(THREAD_ID, vi.fn().mockResolvedValue(7)),
      ).resolves.toBe(7);
    });

    it("fails with the thread id, the original message and the original error as the cause", async () => {
      expect.hasAssertions();

      const built = await build();
      const original = new Error("model unavailable");
      const failure: unknown = await built.service
        .invokeThread(THREAD_ID, vi.fn().mockRejectedValue(original))
        .catch((error: unknown) => error);

      expect(failure).toBeInstanceOf(ThreadFailedError);
      expect(failure).toMatchObject({
        cause: original,
        message: "model unavailable",
        name: "ThreadFailedError",
        threadId: THREAD_ID,
      });
    });

    it("keeps the text of a failure that is not an error", async () => {
      expect.hasAssertions();

      const built = await build();

      await expect(
        built.service.invokeThread(
          THREAD_ID,
          vi.fn().mockRejectedValue("plain failure"),
        ),
      ).rejects.toMatchObject({
        cause: "plain failure",
        message: "plain failure",
      });
    });
  });

  describe("searchSources", () => {
    it("searches with the prompt's query and returns the query and the rendered sources", async () => {
      expect.hasAssertions();

      const built = await build();

      built.prompts.searchSourcesQuery.mockReturnValue("the query");
      built.research.gatherSources.mockResolvedValue(SOURCES);
      built.research.renderSources.mockReturnValue("rendered sources");

      const update = await built.service.searchSources(stateOf());

      expect(built.prompts.searchSourcesQuery).toHaveBeenCalledWith(SUBJECT);
      expect(built.research.gatherSources).toHaveBeenCalledWith("the query");
      expect(built.research.renderSources).toHaveBeenCalledWith(SOURCES);
      expect(update).toStrictEqual({
        query: "the query",
        sources: "rendered sources",
      });
    });

    it("lets the research's failure through", async () => {
      expect.hasAssertions();

      const built = await build();

      built.research.gatherSources.mockRejectedValue(
        new NoSourcesError("the query"),
      );

      await expect(built.service.searchSources(stateOf())).rejects.toThrow(
        NoSourcesError,
      );
    });
  });

  describe("beginThread", () => {
    async function buildWithSubject(): Promise<Built> {
      const { instance, mock } = await buildTestingModule(
        ResearchGraphService,
        {
          imports: [SubjectModule],
          mocks: [CheckpointerService, PromptService, ResearchService],
          providers: [
            {
              provide: DataSource,
              useValue: createMock<DataSource>({
                getRepository: () => ({
                  findOneBy: vi
                    .fn<() => Promise<Record<string, unknown>>>()
                    .mockResolvedValue({
                      name: "The Fool",
                      slug: "the-fool",
                    }),
                }),
              }),
            },
          ],
        },
      );
      const promptService = new PromptService();
      mock(PromptService).describeSubjectType.mockImplementation(
        (subjectType) => promptService.describeSubjectType(subjectType),
      );

      return {
        checkpointer: mock(CheckpointerService),
        prompts: mock(PromptService),
        research: mock(ResearchService),
        service: instance,
      };
    }

    it("checks SearxNG, loads the subject and starts a thread carrying its metadata", async () => {
      expect.hasAssertions();

      const built = await buildWithSubject();
      const saver =
        createMock<Awaited<ReturnType<CheckpointerService["saver"]>>>();
      const configuration = { configurable: { thread_id: "thread-1" } };

      built.research.requireSearxng.mockResolvedValue(undefined);
      built.checkpointer.startThread.mockReturnValue({
        configuration,
        threadId: "thread-1",
      });
      built.checkpointer.saver.mockResolvedValue(saver);

      await expect(
        built.service.beginThread(SUBJECT_REFERENCE, "reference"),
      ).resolves.toStrictEqual({
        checkpointer: saver,
        configuration,
        subject: SUBJECT,
        subjectId: "subject-1",
        subjectType: "tarot-card",
        threadId: "thread-1",
      });
      expect(built.checkpointer.startThread).toHaveBeenCalledWith({
        application: THREAD_APPLICATION,
        kind: "reference",
        subjectId: "subject-1",
        subjectSlug: "the-fool",
        subjectType: "tarot-card",
      });
    });

    it("starts nothing when SearxNG is down", async () => {
      expect.hasAssertions();

      const built = await buildWithSubject();

      built.research.requireSearxng.mockRejectedValue(
        new Error("run searxng:up"),
      );

      await expect(
        built.service.beginThread(SUBJECT_REFERENCE, "reference"),
      ).rejects.toThrow("run searxng:up");
      expect(built.checkpointer.startThread).not.toHaveBeenCalled();
    });
  });
});
