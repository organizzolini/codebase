import { describe, expect, it } from "vitest";

import { ThreadNotFoundError, ThreadService } from "@codebase/inference";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { PromptService } from "../prompt/prompt.service";

import { ThreadsService } from "./threads.service";

import type { ThreadDetails, ThreadSummary } from "@codebase/inference";
import type { DeepMocked } from "@golevelup/ts-vitest";

const PROVIDERS = [PromptService];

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
  service: ThreadsService;
  threads: DeepMocked<ThreadService>;
}> {
  const { instance, mock } = await buildTestingModule(ThreadsService, {
    mocks: [ThreadService],
    providers: PROVIDERS,
  });

  const threads = mock(ThreadService);

  // The markdown these tests read keeps its real fences.
  threads.fenced.mockImplementation((value) =>
    ThreadService.prototype.fenced(value),
  );

  return { service: instance, threads };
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

const AFFIRMATIONS_METADATA = {
  ...METADATA,
  kind: "affirmations",
  subjectSlug: "fehu",
  subjectType: "rune",
};

const GRAMMAR = {
  emoji: "⭐",
  examples: [],
  id: "grammar-1",
  mood: { name: "Indicative", note: "States a fact" },
  name: "Present Indicative",
  note: "Asserts a present state",
};

const GRAMMAR_NAME = new PromptService().describeGrammar(GRAMMAR).name;

const REVIEW = {
  attempt: 1,
  grammar: { reason: null, valid: true },
  grammarId: "grammar-1",
  passed: true,
  subject: { reason: null, valid: true },
  text: "I am steady",
};

const THREAD_ID = "4b1f6f0e-6a53-4c43-a1c1-0f3d2f5b7a11";

/** The thread written as markdown, with its model messages when it has steps. */
async function markdownOf(
  overrides: Partial<ThreadDetails>,
  includeMessages = false,
): Promise<string> {
  const { service, threads } = await build();

  threads.getThread.mockResolvedValue(threadOf(overrides));
  threads.getWholeThread.mockResolvedValue(threadOf(overrides));

  return service.renderThread(THREAD_ID, {
    format: "markdown",
    includeMessages,
  });
}

/** The thread's view, read from a stored thread with the given values. */
async function viewOf(
  overrides: Partial<ThreadSummary>,
  options: { includeMessages?: true } = {},
): Promise<Awaited<ReturnType<ThreadsService["viewThread"]>>> {
  const { service, threads } = await build();

  threads.getThread.mockResolvedValue(summaryOf(overrides));
  threads.getWholeThread.mockResolvedValue(threadOf(overrides));

  return service.viewThread("thread-1", options);
}

describe(ThreadsService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(ThreadsService, {
      mocks: [ThreadService],
      providers: PROVIDERS,
    });

    expect(instance).toBeInstanceOf(ThreadsService);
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

  describe("renderThreads", () => {
    it("lines up the headings and every thread, numbers to the right", async () => {
      expect.hasAssertions();

      const { service, threads } = await build();

      threads.listThreads.mockResolvedValue([
        summaryOf({
          metadata: {
            ...METADATA,
            kind: "affirmations",
            subjectSlug: "fehu",
            subjectType: "rune",
          },
          stepCount: 12,
          threadId: "4b1f6f0e-6a53-4c43-a1c1-0f3d2f5b7a11",
          values: {
            tokenUsage: { inputTokens: 1, outputTokens: 1, totalTokens: 6860 },
          },
        }),
        summaryOf({
          status: "failed",
          stepCount: 1,
          threadId: "9d3c2b1a-0000-4000-8000-000000000001",
          values: {
            tokenUsage: { inputTokens: 1, outputTokens: 1, totalTokens: 15 },
          },
        }),
      ]);

      await expect(service.renderThreads({ limit: 20 })).resolves.toBe(
        [
          "THREAD ID                             KIND          SUBJECT     STATUS     STARTED               STEPS  TOKENS",
          "4b1f6f0e-6a53-4c43-a1c1-0f3d2f5b7a11  affirmations  rune/fehu   completed  2026-12-02T10:00:00Z     12    6860",
          "9d3c2b1a-0000-4000-8000-000000000001  reference     color/head  failed     2026-12-02T10:00:00Z      1      15",
        ].join("\n"),
      );
    });

    it("says so when no thread matches", async () => {
      expect.hasAssertions();

      const { service, threads } = await build();

      threads.listThreads.mockResolvedValue([]);

      await expect(service.renderThreads({ limit: 20 })).resolves.toBe(
        "No threads match.",
      );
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

  describe("what ThreadsService reads of a stored thread", () => {
    describe("the thread's metadata and state", () => {
      it("reads an affirmancy thread's metadata and state", async () => {
        expect.hasAssertions();

        const view = await viewOf({
          metadata: AFFIRMATIONS_METADATA,
          values: { document: "text" },
        });

        expect(view).toMatchObject({
          documents: [{ text: "text", title: "Reference document" }],
          kind: "affirmations",
          subjectId: "subject-1",
          subjectSlug: "fehu",
          subjectType: "rune",
        });
      });

      it("ignores another application's thread", async () => {
        expect.hasAssertions();

        await expect(
          viewOf({ metadata: { application: "lexico" } }),
        ).rejects.toThrow(new ThreadNotFoundError("thread-1"));
      });
    });

    describe("the row of a thread", () => {
      it("summarizes the thread with its token total", async () => {
        expect.hasAssertions();

        const { service, threads } = await build();

        threads.listThreads.mockResolvedValue([
          summaryOf({
            metadata: { ...METADATA, kind: "affirmations" },
            stepCount: 4,
            values: {
              tokenUsage: { inputTokens: 1, outputTokens: 2, totalTokens: 3 },
            },
          }),
        ]);

        await expect(service.listThreads({ limit: 5 })).resolves.toStrictEqual([
          {
            kind: "affirmations",
            startedAt: new Date("2026-12-02T10:00:00Z"),
            status: "completed",
            stepCount: 4,
            subjectSlug: "head",
            subjectType: "color",
            threadId: "thread-1",
            totalTokens: 3,
          },
        ]);
      });

      it("counts no tokens before the first call, and skips another application's thread", async () => {
        expect.hasAssertions();

        const { service, threads } = await build();

        threads.listThreads.mockResolvedValue([
          summaryOf({ values: {} }),
          summaryOf({ metadata: {} }),
        ]);

        const rows = await service.listThreads({ limit: 5 });

        expect(rows).toHaveLength(1);
        expect(rows[0]?.totalTokens).toBe(0);
      });
    });

    describe("the token usage of a thread", () => {
      it("is zero before the first call", async () => {
        expect.hasAssertions();

        const view = await viewOf({ values: {} });

        expect(view.tokenUsage).toStrictEqual({
          inputTokens: 0,
          outputTokens: 0,
          totalTokens: 0,
        });
      });
    });

    describe("the documents of a thread", () => {
      const values = {
        document: "the document",
        documentAnalysis: "the analysis",
        sourceAnalysis: "the brief",
      };

      it("titles an affirmation thread's three texts", async () => {
        expect.hasAssertions();

        const view = await viewOf({ metadata: AFFIRMATIONS_METADATA, values });

        expect(view.documents).toStrictEqual([
          { text: "the brief", title: "Source analysis" },
          { text: "the document", title: "Reference document" },
          { text: "the analysis", title: "Document analysis" },
        ]);
      });

      it("titles the document of a reference thread, and skips what is not written yet", async () => {
        expect.hasAssertions();

        const written = await viewOf({ values });
        const empty = await viewOf({ values: {} });

        expect(written.documents).toStrictEqual([
          { text: "the document", title: "Reference document" },
        ]);
        expect(empty.documents).toStrictEqual([]);
      });
    });

    describe("the grammars of a thread", () => {
      it("pairs each started grammar with its outcome and reviews, in order", async () => {
        expect.hasAssertions();

        const outcome = {
          attempts: 1,
          exhausted: false,
          grammarId: "grammar-1",
          keptCount: 1,
          rejectedCount: 0,
        };
        const view = await viewOf({
          values: {
            grammars: [
              GRAMMAR,
              { ...GRAMMAR, id: "grammar-2" },
              { ...GRAMMAR, id: "grammar-3" },
            ],
            outcomes: [outcome],
            reviews: [REVIEW, { ...REVIEW, grammarId: "grammar-3" }],
          },
        });

        expect(view.grammars).toStrictEqual([
          {
            grammarId: "grammar-1",
            name: GRAMMAR_NAME,
            outcome,
            reviews: [REVIEW],
          },
          {
            grammarId: "grammar-3",
            name: GRAMMAR_NAME,
            reviews: [{ ...REVIEW, grammarId: "grammar-3" }],
          },
        ]);
      });

      it("is empty before any grammar was started", async () => {
        expect.hasAssertions();

        const notStarted = await viewOf({ values: {} });
        const listed = await viewOf({ values: { grammars: [GRAMMAR] } });

        expect(notStarted.grammars).toStrictEqual([]);
        expect(listed.grammars).toStrictEqual([]);
      });
    });

    describe("the parts only some threads have", () => {
      const call = {
        answer: "a",
        messages: [{ content: "c", role: "user" }],
        stage: "write",
        tier: "main",
        usage: { inputTokens: 1, outputTokens: 1, totalTokens: 2 },
      };
      const steps = [
        { messages: [call], nodes: ["write"], step: 2 },
        { messages: [], nodes: ["__start__"], step: 0 },
      ];

      it("keeps what the thread has: the message, the sources and the calls of the steps that made any", async () => {
        expect.hasAssertions();

        const { service, threads } = await build();

        threads.getWholeThread.mockResolvedValue({
          ...threadOf({
            errorMessage: "boom",
            values: { sources: "the sources" },
          }),
          steps,
        });

        const view = await service.viewThread("thread-1", {
          includeMessages: true,
        });

        expect(view).toMatchObject({
          errorMessage: "boom",
          sources: "the sources",
          steps: [{ modelCalls: [call], nodes: ["write"], step: 2 }],
        });
      });

      it("leaves out what the thread does not have", async () => {
        expect.hasAssertions();

        const view = await viewOf({ values: {} });

        expect(view).not.toHaveProperty("errorMessage");
        expect(view).not.toHaveProperty("sources");
        expect(view).not.toHaveProperty("steps");
      });
    });

    describe("the thread written as markdown", () => {
      const outcome = {
        attempts: 2,
        exhausted: false,
        grammarId: "grammar-1",
        keptCount: 1,
        rejectedCount: 1,
      };
      const values = {
        document: "Fehu is wealth.",
        grammars: [GRAMMAR],
        outcomes: [outcome],
        reviews: [
          {
            attempt: 1,
            grammar: { reason: "wrong tense", valid: false },
            grammarId: "grammar-1",
            passed: false,
            subject: { reason: null, valid: true },
            text: "I welcomed what I have",
          },
        ],
        sources: "rendered sources",
        tokenUsage: {
          inputTokens: 5000,
          outputTokens: 1860,
          totalTokens: 6860,
        },
        validationFailures: ["[grammar] 'I welcomed what I have': wrong tense"],
      };

      it("writes the header, then each section that has content", async () => {
        expect.hasAssertions();

        const text = await markdownOf({
          metadata: AFFIRMATIONS_METADATA,
          startedAt: new Date("2026-12-02T14:03:11Z"),
          stepCount: 12,
          threadId: THREAD_ID,
          values,
        });

        expect(
          text.startsWith(`# Thread ${THREAD_ID}\n\n- **Kind:** affirmations`),
        ).toBe(true);
        expect(text).toContain("- **Subject:** rune/fehu (subject-1)");
        expect(text).toContain("- **Started:** 2026-12-02T14:03:11.000Z");
        expect(text).toContain("## Sources\n\n```text\nrendered sources\n```");
        expect(text).toContain("## Document: Reference document");
        expect(text).toContain(
          `### ${GRAMMAR_NAME} (grammar-1)\n\n1 kept, 1 rejected, 2 attempts`,
        );
        expect(text).toContain(
          "- rejected (attempt 1): I welcomed what I have\n  - grammar: wrong tense\n  - subject: ok",
        );
        expect(text).toContain(
          "## Validation failures\n\n- [grammar] 'I welcomed what I have': wrong tense",
        );
        expect(text).toContain(
          "## Usage\n\n6860 tokens (5000 input, 1860 output)",
        );
        expect(text).not.toContain("## Messages");
      });

      it("shows the error of a failed thread and leaves out sections with nothing in them", async () => {
        expect.hasAssertions();

        const text = await markdownOf({
          errorMessage: "model said no",
          status: "failed",
          values: {},
        });

        expect(text).toContain("- **Error:** model said no");
        expect(
          text.split("\n").filter((line) => line.startsWith("## ")),
        ).toStrictEqual(["## Usage"]);
      });

      it("names a grammar that has no outcome yet, and an exhausted one", async () => {
        expect.hasAssertions();

        const text = await markdownOf({
          values: {
            grammars: [GRAMMAR, { ...GRAMMAR, id: "grammar-2" }],
            outcomes: [
              {
                attempts: 1,
                exhausted: true,
                grammarId: "grammar-2",
                keptCount: 0,
                rejectedCount: 3,
              },
            ],
            reviews: [
              REVIEW,
              {
                ...REVIEW,
                grammar: { reason: null, valid: false },
                grammarId: "grammar-2",
                passed: false,
                text: "x",
              },
            ],
          },
        });

        expect(text).toContain(
          `### ${GRAMMAR_NAME} (grammar-1)\n\nnot finished`,
        );
        expect(text).toContain("0 kept, 3 rejected, 1 attempt, exhausted");
        expect(text).toContain("  - grammar: rejected\n  - subject: ok");
      });

      it("writes the model messages of every step only when the thread has them", async () => {
        expect.hasAssertions();

        const call = {
          answer: "the answer",
          messages: [
            { content: "be brief", role: "system" },
            { content: "write\nit", role: "user" },
          ],
          stage: "generateDocument",
          tier: "generative",
          usage: { inputTokens: 10, outputTokens: 5, totalTokens: 15 },
        };
        const steps = [
          { messages: [call], nodes: ["generate_document"], step: 3 },
          { messages: [call], nodes: [], step: 4 },
        ];
        const text = await markdownOf({ steps }, true);

        expect(text).toContain("## Messages");
        expect(text).toContain("### Step 3 (generate_document)");
        expect(text).toContain(
          "#### generateDocument (generative): 15 tokens (10 input, 5 output)",
        );
        expect(text).toContain("system:\n\n```text\nbe brief\n```");
        expect(text).toContain("answer:\n\n```text\nthe answer\n```");
        expect(text).toContain("### Step 4\n\n#### generateDocument");
        await expect(markdownOf({ steps })).resolves.not.toContain(
          "## Messages",
        );
      });
    });
  });
});
