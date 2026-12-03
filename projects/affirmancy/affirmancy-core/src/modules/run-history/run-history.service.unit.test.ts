import { describe, expect, it } from "vitest";

import { ThreadHistoryService, ThreadNotFoundError } from "@codebase/inference";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { RunNotFoundError } from "./run-history.constants";
import { RunHistoryService } from "./run-history.service";

import type { ThreadDetails } from "@codebase/inference";
import type { DeepMocked } from "@golevelup/ts-vitest";

const METADATA = {
  application: "affirmancy",
  categorySlug: "body-region",
  kind: "semantic",
  subjectId: "subject-1",
  subjectSlug: "head",
};
const CALL = {
  answer: "text",
  messages: [{ content: "write", role: "user" }],
  stage: "generate_semantic_document",
  tier: "generative",
  usage: { inputTokens: 1, outputTokens: 2, totalTokens: 3 },
};

async function build(): Promise<{
  history: DeepMocked<ThreadHistoryService>;
  service: RunHistoryService;
}> {
  const { instance, mock } = await buildTestingModule(RunHistoryService, {
    mocks: [ThreadHistoryService],
  });

  return { history: mock(ThreadHistoryService), service: instance };
}

function threadOf(overrides: Partial<ThreadDetails> = {}): ThreadDetails {
  return {
    metadata: METADATA,
    startedAt: new Date("2026-12-02T10:00:00Z"),
    status: "completed",
    stepCount: 2,
    threadId: "thread-1",
    values: { document: "text", sources: "pages", tokenUsage: CALL.usage },
    ...overrides,
  };
}

describe(RunHistoryService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(RunHistoryService, {
      mocks: [ThreadHistoryService],
    });

    expect(instance).toBeInstanceOf(RunHistoryService);
  });

  describe("listRuns", () => {
    it("filters the threads by application, kind and subject, and keeps affirmancy runs", async () => {
      expect.hasAssertions();

      const { history, service } = await build();

      history.listThreads.mockResolvedValue([
        threadOf(),
        threadOf({ metadata: { application: "lexico" } }),
      ]);

      const rows = await service.listRuns({
        kind: "semantic",
        limit: 5,
        subjectSlug: "head",
      });

      expect(history.listThreads).toHaveBeenCalledWith({
        limit: 5,
        metadata: {
          application: "affirmancy",
          kind: "semantic",
          subjectSlug: "head",
        },
      });
      expect(rows).toHaveLength(1);
      expect(rows[0]).toMatchObject({ kind: "semantic", totalTokens: 3 });
    });

    it("filters by application alone when no kind or subject is given", async () => {
      expect.hasAssertions();

      const { history, service } = await build();

      history.listThreads.mockResolvedValue([]);

      await expect(service.listRuns({ limit: 20 })).resolves.toStrictEqual([]);
      expect(history.listThreads).toHaveBeenCalledWith({
        limit: 20,
        metadata: { application: "affirmancy" },
      });
    });
  });

  describe("viewRun", () => {
    it("reads a run as typed sections", async () => {
      expect.hasAssertions();

      const { history, service } = await build();

      history.readThread.mockResolvedValue(
        threadOf({ errorMessage: "boom", status: "failed" }),
      );

      await expect(service.viewRun("thread-1")).resolves.toStrictEqual({
        categorySlug: "body-region",
        combinations: [],
        documents: [{ text: "text", title: "Semantic document" }],
        errorMessage: "boom",
        kind: "semantic",
        sources: "pages",
        startedAt: new Date("2026-12-02T10:00:00Z"),
        status: "failed",
        stepCount: 2,
        subjectId: "subject-1",
        subjectSlug: "head",
        threadId: "thread-1",
        tokenUsage: CALL.usage,
        totalTokens: 3,
        validationFailures: [],
      });
      expect(history.readThread).toHaveBeenCalledWith("thread-1", {});
    });

    it("reads the model calls of every step when asked", async () => {
      expect.hasAssertions();

      const { history, service } = await build();

      history.readThread.mockResolvedValue(
        threadOf({ steps: [{ messages: [CALL], step: 2 }] }),
      );

      const view = await service.viewRun("thread-1", {
        includeMessages: true,
      });

      expect(history.readThread).toHaveBeenCalledWith("thread-1", {
        messagesChannel: "modelCalls",
      });
      expect(view.steps).toStrictEqual([{ modelCalls: [CALL], step: 2 }]);
    });

    it("names the id of a thread that is unknown", async () => {
      expect.hasAssertions();

      const { history, service } = await build();

      history.readThread.mockRejectedValue(new ThreadNotFoundError("nope"));

      await expect(service.viewRun("nope")).rejects.toThrow(
        new RunNotFoundError("nope"),
      );
      await expect(service.viewRun("nope")).rejects.toThrow(
        "No run has the thread id nope",
      );
    });

    it("names the id of a thread that belongs to another application", async () => {
      expect.hasAssertions();

      const { history, service } = await build();

      history.readThread.mockResolvedValue(
        threadOf({ metadata: { application: "lexico" } }),
      );

      await expect(service.viewRun("thread-1")).rejects.toThrow(
        "No run has the thread id thread-1",
      );
    });

    it("lets any other failure through", async () => {
      expect.hasAssertions();

      const { history, service } = await build();

      history.readThread.mockRejectedValue(new Error("database down"));

      await expect(service.viewRun("thread-1")).rejects.toThrow(
        "database down",
      );
    });
  });
});
