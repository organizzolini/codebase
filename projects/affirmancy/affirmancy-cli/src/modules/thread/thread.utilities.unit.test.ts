import { describe, expect, it } from "vitest";

import { formatThreadView } from "./thread.utilities";

import type { ThreadView } from "@codebase/affirmancy-core";

const THREAD_ID = "4b1f6f0e-6a53-4c43-a1c1-0f3d2f5b7a11";

const VIEW: ThreadView = {
  categorySlug: "rune",
  combinations: [
    {
      combinationId: "combination-1",
      name: "Present, first person",
      outcome: {
        attempts: 2,
        combinationId: "combination-1",
        exhausted: false,
        keptCount: 1,
        rejectedCount: 1,
      },
      reviews: [
        {
          attempt: 1,
          combinationId: "combination-1",
          grammar: { reason: "wrong tense", valid: false },
          passed: false,
          subject: { reason: null, valid: true },
          text: "I welcomed what I have",
        },
        {
          attempt: 2,
          combinationId: "combination-1",
          grammar: { reason: null, valid: true },
          passed: true,
          subject: { reason: null, valid: true },
          text: "I welcome what I have",
        },
      ],
    },
  ],
  documents: [
    { text: "Fehu is wealth.\n\nIt is cattle.", title: "Reference document" },
  ],
  kind: "affirmations",
  sources: "rendered sources",
  startedAt: new Date("2026-12-02T14:03:11Z"),
  status: "completed",
  stepCount: 12,
  subjectId: "subject-1",
  subjectSlug: "fehu",
  threadId: THREAD_ID,
  tokenUsage: { inputTokens: 5000, outputTokens: 1860, totalTokens: 6860 },
  totalTokens: 6860,
  validationFailures: ["[grammar] 'I welcomed what I have': wrong tense"],
};

describe(formatThreadView, () => {
  it("prints the header, then each section", () => {
    expect(formatThreadView(VIEW)).toStrictEqual([
      `Thread ${THREAD_ID}`,
      "  Kind     affirmations",
      "  Subject  rune/fehu (subject-1)",
      "  Status   completed",
      "  Started  2026-12-02T14:03:11Z",
      "  Steps    12",
      "",
      "Sources",
      "  rendered sources",
      "",
      "Document: Reference document",
      "  Fehu is wealth.",
      "",
      "  It is cattle.",
      "",
      "Affirmations",
      "  Present, first person (combination-1): 1 kept, 1 rejected, 2 attempts",
      "    rejected (attempt 1): I welcomed what I have",
      "      grammar: wrong tense; subject: ok",
      "    kept (attempt 2): I welcome what I have",
      "      grammar: ok; subject: ok",
      "",
      "Validation failures",
      "  [grammar] 'I welcomed what I have': wrong tense",
      "",
      "Usage",
      "  6860 tokens (5000 input, 1860 output)",
      "",
    ]);
  });

  it("shows the error of a failed thread and leaves out sections with nothing in them", () => {
    const lines = formatThreadView({
      ...VIEW,
      combinations: [],
      documents: [],
      errorMessage: "model said no",
      status: "failed",
      validationFailures: [],
    });

    expect(lines).toContain("  Error    model said no");
    expect(lines.filter((line) => /^[A-Z]/u.test(line))).toStrictEqual([
      `Thread ${THREAD_ID}`,
      "Sources",
      "Usage",
    ]);
  });

  it("names a combination that has no outcome yet, and an exhausted one", () => {
    const lines = formatThreadView({
      ...VIEW,
      combinations: [
        {
          combinationId: "combination-1",
          name: "Present, first person",
          reviews: [],
        },
        {
          combinationId: "combination-2",
          name: "Past",
          outcome: {
            attempts: 1,
            combinationId: "combination-2",
            exhausted: true,
            keptCount: 0,
            rejectedCount: 3,
          },
          reviews: [
            {
              attempt: 1,
              combinationId: "combination-2",
              grammar: { reason: null, valid: false },
              passed: false,
              subject: { reason: null, valid: true },
              text: "x",
            },
          ],
        },
      ],
    });

    expect(lines).toContain(
      "  Present, first person (combination-1): not finished",
    );
    expect(lines).toContain(
      "  Past (combination-2): 0 kept, 3 rejected, 1 attempt, exhausted",
    );
    expect(lines).toContain("      grammar: rejected; subject: ok");
  });

  it("prints the model messages of every step only when the view has them", () => {
    const lines = formatThreadView({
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
          step: 3,
        },
      ],
    });

    expect(lines.slice(lines.indexOf("Messages"))).toStrictEqual([
      "Messages",
      "  Step 3",
      "    generateDocument (generative): 15 tokens (10 input, 5 output)",
      "      system:",
      "        be brief",
      "      user:",
      "        write",
      "        it",
      "      answer:",
      "        the answer",
      "",
    ]);
    expect(formatThreadView(VIEW)).not.toContain("Messages");
  });
});
