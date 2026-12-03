import { describe, expect, it } from "vitest";

import { ThreadNotFoundError, ThreadService } from "@codebase/inference";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { AffirmancyThreadsService } from "./affirmancy-threads.service";

import type { ThreadDetails, ThreadSummary } from "@codebase/inference";
import type { DeepMocked } from "@golevelup/ts-vitest";

const METADATA = {
  application: "affirmancy",
  kind: "reference",
  subjectId: "subject-1",
  subjectSlug: "head",
  subjectType: "color",
};
const CALL = {
  answer: "text",
  messages: [{ content: "write", role: "user" }],
  stage: "generate_document",
  tier: "generative",
  usage: { inputTokens: 1, outputTokens: 2, totalTokens: 3 },
};

async function build(): Promise<{
  service: AffirmancyThreadsService;
  threads: DeepMocked<ThreadService>;
}> {
  const { instance, mock } = await buildTestingModule(
    AffirmancyThreadsService,
    {
      mocks: [ThreadService],
    },
  );

  return { service: instance, threads: mock(ThreadService) };
}

function summaryOf(overrides: Partial<ThreadSummary> = {}): ThreadSummary {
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

function threadOf(overrides: Partial<ThreadDetails> = {}): ThreadDetails {
  return { ...summaryOf(), steps: [], ...overrides };
}

describe(AffirmancyThreadsService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(AffirmancyThreadsService, {
      mocks: [ThreadService],
    });

    expect(instance).toBeInstanceOf(AffirmancyThreadsService);
  });

  describe("listThreads", () => {
    it("filters the threads by application, kind and subject, and keeps affirmancy threads", async () => {
      expect.hasAssertions();

      const { service, threads } = await build();

      threads.listThreads.mockResolvedValue([
        summaryOf(),
        summaryOf({ metadata: { application: "lexico" } }),
      ]);

      const rows = await service.listThreads({
        kind: "reference",
        limit: 5,
        subjectSlug: "head",
      });

      expect(threads.listThreads).toHaveBeenCalledWith({
        limit: 5,
        metadata: {
          application: "affirmancy",
          kind: "reference",
          subjectSlug: "head",
        },
      });
      expect(rows).toHaveLength(1);
      expect(rows[0]).toMatchObject({ kind: "reference", totalTokens: 3 });
    });

    it("filters by application alone when no kind or subject is given", async () => {
      expect.hasAssertions();

      const { service, threads } = await build();

      threads.listThreads.mockResolvedValue([]);

      await expect(service.listThreads({ limit: 20 })).resolves.toStrictEqual(
        [],
      );
      expect(threads.listThreads).toHaveBeenCalledWith({
        limit: 20,
        metadata: { application: "affirmancy" },
      });
    });
  });

  describe("viewThread", () => {
    it("reads a thread as typed sections", async () => {
      expect.hasAssertions();

      const { service, threads } = await build();

      threads.getThread.mockResolvedValue(
        summaryOf({ errorMessage: "boom", status: "failed" }),
      );

      await expect(service.viewThread("thread-1")).resolves.toStrictEqual({
        documents: [{ text: "text", title: "Reference document" }],
        errorMessage: "boom",
        grammars: [],
        kind: "reference",
        sources: "pages",
        startedAt: new Date("2026-12-02T10:00:00Z"),
        status: "failed",
        stepCount: 2,
        subjectId: "subject-1",
        subjectSlug: "head",
        subjectType: "color",
        threadId: "thread-1",
        tokenUsage: CALL.usage,
        totalTokens: 3,
        validationFailures: [],
      });
      expect(threads.getWholeThread).not.toHaveBeenCalled();
    });

    it("reads the model calls of every step when asked", async () => {
      expect.hasAssertions();

      const { service, threads } = await build();

      threads.getWholeThread.mockResolvedValue(
        threadOf({
          steps: [{ messages: [CALL], nodes: ["generate_document"], step: 2 }],
        }),
      );

      const view = await service.viewThread("thread-1", {
        includeMessages: true,
      });

      expect(threads.getWholeThread).toHaveBeenCalledWith("thread-1", {
        messagesChannel: "modelCalls",
      });
      expect(view.steps).toStrictEqual([
        { modelCalls: [CALL], nodes: ["generate_document"], step: 2 },
      ]);
    });

    it("names the id of a thread that is unknown", async () => {
      expect.hasAssertions();

      const { service, threads } = await build();

      threads.getThread.mockRejectedValue(new ThreadNotFoundError("nope"));

      await expect(service.viewThread("nope")).rejects.toThrow(
        new ThreadNotFoundError("nope"),
      );
    });

    it("names the id of a thread that belongs to another application", async () => {
      expect.hasAssertions();

      const { service, threads } = await build();

      threads.getThread.mockResolvedValue(
        summaryOf({ metadata: { application: "lexico" } }),
      );

      await expect(service.viewThread("thread-1")).rejects.toThrow(
        new ThreadNotFoundError("thread-1"),
      );
    });

    it("lets any other failure through", async () => {
      expect.hasAssertions();

      const { service, threads } = await build();

      threads.getThread.mockRejectedValue(new Error("database down"));

      await expect(service.viewThread("thread-1")).rejects.toThrow(
        "database down",
      );
    });
  });

  describe("renderThread", () => {
    it("writes the view as JSON", async () => {
      expect.hasAssertions();

      const { service, threads } = await build();

      threads.getThread.mockResolvedValue(summaryOf());

      const text = await service.renderThread("thread-1", { format: "json" });

      expect(JSON.parse(text)).toMatchObject({
        kind: "reference",
        threadId: "thread-1",
        tokenUsage: CALL.usage,
      });
    });

    it("writes the view as markdown, with the messages when asked", async () => {
      expect.hasAssertions();

      const { service, threads } = await build();

      threads.getWholeThread.mockResolvedValue(
        threadOf({
          steps: [{ messages: [CALL], nodes: ["generate_document"], step: 2 }],
        }),
      );

      const text = await service.renderThread("thread-1", {
        format: "markdown",
        includeMessages: true,
      });

      expect(text).toContain("# Thread thread-1");
      expect(text).toContain("### Step 2 (generate_document)");
    });
  });
});
