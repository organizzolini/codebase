import { describe, expect, it } from "vitest";

import { describeGrammar } from "../prompt/prompt.utilities";

import {
  documentsOf,
  formatThreadView,
  grammarsOf,
  parseThread,
  threadViewExtrasOf,
  tokenUsageOf,
  toThreadRow,
} from "./affirmancy-threads.utilities";

import type { ThreadState, ThreadView } from "./affirmancy-threads.types";
import type { ThreadSummary } from "@codebase/inference";

const METADATA = {
  application: "affirmancy",
  kind: "affirmations",
  subjectId: "subject-1",
  subjectSlug: "head",
  subjectType: "color",
};

function threadOf(overrides: Partial<ThreadSummary> = {}): ThreadSummary {
  return {
    metadata: METADATA,
    startedAt: new Date("2026-12-02T10:00:00Z"),
    status: "completed",
    stepCount: 4,
    threadId: "thread-1",
    values: {},
    ...overrides,
  };
}

const GRAMMAR = {
  emoji: "⭐",
  examples: [],
  id: "grammar-1",
  mood: { name: "Indicative", note: "States a fact" },
  name: "Present Indicative",
  note: "Asserts a present state",
};

const GRAMMAR_NAME = describeGrammar(GRAMMAR).name;

const THREAD_ID = "4b1f6f0e-6a53-4c43-a1c1-0f3d2f5b7a11";

const VIEW: ThreadView = {
  documents: [{ text: "Fehu is wealth.", title: "Reference document" }],
  grammars: [
    {
      grammarId: "grammar-1",
      name: "Present, first person",
      outcome: {
        attempts: 2,
        exhausted: false,
        grammarId: "grammar-1",
        keptCount: 1,
        rejectedCount: 1,
      },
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
    },
  ],
  kind: "affirmations",
  sources: "rendered sources",
  startedAt: new Date("2026-12-02T14:03:11Z"),
  status: "completed",
  stepCount: 12,
  subjectId: "subject-1",
  subjectSlug: "fehu",
  subjectType: "rune",
  threadId: THREAD_ID,
  tokenUsage: { inputTokens: 5000, outputTokens: 1860, totalTokens: 6860 },
  totalTokens: 6860,
  validationFailures: ["[grammar] 'I welcomed what I have': wrong tense"],
};

describe("run history utilities", () => {
  describe(parseThread, () => {
    it("reads an affirmancy thread's metadata and state", () => {
      expect(
        parseThread(threadOf({ values: { document: "text" } })),
      ).toStrictEqual({
        metadata: METADATA,
        state: { document: "text" },
      });
    });

    it("ignores another application's thread", () => {
      expect(
        parseThread(threadOf({ metadata: { application: "lexico" } })),
      ).toBeUndefined();
    });
  });

  describe(toThreadRow, () => {
    it("summarizes the thread with its token total", () => {
      expect(
        toThreadRow(
          threadOf({
            values: {
              tokenUsage: { inputTokens: 1, outputTokens: 2, totalTokens: 3 },
            },
          }),
        ),
      ).toStrictEqual({
        kind: "affirmations",
        startedAt: new Date("2026-12-02T10:00:00Z"),
        status: "completed",
        stepCount: 4,
        subjectSlug: "head",
        subjectType: "color",
        threadId: "thread-1",
        totalTokens: 3,
      });
    });

    it("counts no tokens before the first call, and skips another application's thread", () => {
      expect(toThreadRow(threadOf())?.totalTokens).toBe(0);
      expect(toThreadRow(threadOf({ metadata: {} }))).toBeUndefined();
    });
  });

  describe(tokenUsageOf, () => {
    it("is zero before the first call", () => {
      expect(tokenUsageOf({})).toStrictEqual({
        inputTokens: 0,
        outputTokens: 0,
        totalTokens: 0,
      });
    });
  });

  describe(documentsOf, () => {
    const state: ThreadState = {
      document: "the document",
      documentAnalysis: "the analysis",
      sourceAnalysis: "the brief",
    };

    it("titles an affirmation thread's three texts", () => {
      expect(documentsOf("affirmations", state)).toStrictEqual([
        { text: "the brief", title: "Source analysis" },
        { text: "the document", title: "Reference document" },
        { text: "the analysis", title: "Document analysis" },
      ]);
    });

    it("titles the document of a reference thread, and skips what is not written yet", () => {
      expect(documentsOf("reference", state)).toStrictEqual([
        { text: "the document", title: "Reference document" },
      ]);
      expect(documentsOf("reference", {})).toStrictEqual([]);
    });
  });

  describe(grammarsOf, () => {
    const review = {
      attempt: 1,
      grammar: { reason: null, valid: true },
      grammarId: "grammar-1",
      passed: true,
      subject: { reason: null, valid: true },
      text: "I am steady",
    };

    it("pairs each started grammar with its outcome and reviews, in order", () => {
      const outcome = {
        attempts: 1,
        exhausted: false,
        grammarId: "grammar-1",
        keptCount: 1,
        rejectedCount: 0,
      };

      expect(
        grammarsOf({
          grammars: [
            GRAMMAR,
            { ...GRAMMAR, id: "grammar-2" },
            { ...GRAMMAR, id: "grammar-3" },
          ],
          outcomes: [outcome],
          reviews: [review, { ...review, grammarId: "grammar-3" }],
        }),
      ).toStrictEqual([
        {
          grammarId: "grammar-1",
          name: GRAMMAR_NAME,
          outcome,
          reviews: [review],
        },
        {
          grammarId: "grammar-3",
          name: GRAMMAR_NAME,
          reviews: [{ ...review, grammarId: "grammar-3" }],
        },
      ]);
    });

    it("is empty before any grammar was started", () => {
      expect(grammarsOf({})).toStrictEqual([]);
      expect(grammarsOf({ grammars: [GRAMMAR] })).toStrictEqual([]);
    });
  });

  describe(threadViewExtrasOf, () => {
    const call = {
      answer: "a",
      messages: [{ content: "c", role: "user" }],
      stage: "write",
      tier: "main",
      usage: { inputTokens: 1, outputTokens: 1, totalTokens: 2 },
    };
    const thread = threadOf();
    const steps = [
      { messages: [call], nodes: ["write"], step: 2 },
      { messages: [], nodes: ["__start__"], step: 0 },
    ];

    it("keeps what the thread has: the message, the sources and the calls of the steps that made any", () => {
      expect(
        threadViewExtrasOf(
          { ...thread, errorMessage: "boom" },
          { sources: "the sources" },
          steps,
        ),
      ).toStrictEqual({
        errorMessage: "boom",
        sources: "the sources",
        steps: [{ modelCalls: [call], nodes: ["write"], step: 2 }],
      });
    });

    it("leaves out what the thread does not have", () => {
      expect(threadViewExtrasOf(threadOf(), {})).toStrictEqual({});
    });
  });

  describe(formatThreadView, () => {
    it("writes the header, then each section that has content", () => {
      const text = formatThreadView(VIEW);

      expect(
        text.startsWith(`# Thread ${THREAD_ID}\n\n- **Kind:** affirmations`),
      ).toBe(true);
      expect(text).toContain("- **Subject:** rune/fehu (subject-1)");
      expect(text).toContain("- **Started:** 2026-12-02T14:03:11.000Z");
      expect(text).toContain("## Sources\n\n```text\nrendered sources\n```");
      expect(text).toContain("## Document: Reference document");
      expect(text).toContain(
        "### Present, first person (grammar-1)\n\n1 kept, 1 rejected, 2 attempts",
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

    it("shows the error of a failed thread and leaves out sections with nothing in them", () => {
      const { sources: _sources, ...withoutSources } = VIEW;
      const text = formatThreadView({
        ...withoutSources,
        documents: [],
        errorMessage: "model said no",
        grammars: [],
        status: "failed",
        validationFailures: [],
      });

      expect(text).toContain("- **Error:** model said no");
      expect(
        text.split("\n").filter((line) => line.startsWith("## ")),
      ).toStrictEqual(["## Usage"]);
    });

    it("names a grammar that has no outcome yet, and an exhausted one", () => {
      const text = formatThreadView({
        ...VIEW,
        grammars: [
          { grammarId: "grammar-1", name: "Present", reviews: [] },
          {
            grammarId: "grammar-2",
            name: "Past",
            outcome: {
              attempts: 1,
              exhausted: true,
              grammarId: "grammar-2",
              keptCount: 0,
              rejectedCount: 3,
            },
            reviews: [
              {
                attempt: 1,
                grammar: { reason: null, valid: false },
                grammarId: "grammar-2",
                passed: false,
                subject: { reason: null, valid: true },
                text: "x",
              },
            ],
          },
        ],
      });

      expect(text).toContain("### Present (grammar-1)\n\nnot finished");
      expect(text).toContain("0 kept, 3 rejected, 1 attempt, exhausted");
      expect(text).toContain("  - grammar: rejected\n  - subject: ok");
    });

    it("writes the model messages of every step only when the view has them", () => {
      const text = formatThreadView({
        ...VIEW,
        steps: [
          {
            modelCalls: [
              {
                answer: "the answer",
                messages: [
                  { content: "be brief", role: "system" },
                  { content: "write\nit", role: "user" },
                ],
                stage: "generateDocument",
                tier: "generative",
                usage: { inputTokens: 10, outputTokens: 5, totalTokens: 15 },
              },
            ],
            nodes: ["generate_document"],
            step: 3,
          },
          { modelCalls: [], nodes: [], step: 4 },
        ],
      });

      expect(text).toContain("## Messages");
      expect(text).toContain("### Step 3 (generate_document)");
      expect(text).toContain(
        "#### generateDocument (generative): 15 tokens (10 input, 5 output)",
      );
      expect(text).toContain("system:\n\n```text\nbe brief\n```");
      expect(text).toContain("answer:\n\n```text\nthe answer\n```");
      expect(text.endsWith("### Step 4")).toBe(true);
      expect(formatThreadView(VIEW)).not.toContain("## Messages");
    });
  });
});
