import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it, vi } from "vitest";

import { GenerationService } from "@codebase/affirmancy-db";
import { InferenceService } from "@codebase/inference";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { PromptService } from "../../../prompt/prompt.service";
import { AFFIRMATION_RETRY_DELAY } from "../../affirmation-graph.constants";
import { CandidateReviewService } from "../candidate-review/candidate-review.service";

import { GrammarBranchService } from "./grammar-branch.service";

import type {
  CandidateReview,
  RetryDelay,
} from "../../affirmation-graph.types";
import type { GrammarBranchInput } from "./grammar-branch.types";

const USAGE = { inputTokens: 100, outputTokens: 10, totalTokens: 110 };
const GRAMMAR = {
  emoji: "1",
  examples: [],
  id: "grammar-one",
  name: "One",
  note: "first",
};
const FACETS = [
  { imagery: "i0", lesson: "l0", name: "facet 0" },
  { imagery: "i1", lesson: "l1", name: "facet 1" },
  { imagery: "i2", lesson: "l2", name: "facet 2" },
];

/** The input a grammar branch gets from the parent thread. */
function branchInput(
  overrides: Partial<GrammarBranchInput> = {},
): GrammarBranchInput {
  return {
    document: "THE DOCUMENT",
    documentAnalysis: "THE BRIEF",
    facets: FACETS,
    grammar: GRAMMAR,
    grammarIndex: 2,
    subject: { name: "Head", typeName: "Color" },
    subjectId: "subject-1",
    subjectType: "color",
    threadId: "thread-1",
    ...overrides,
  };
}

/** A passing review of one text. */
function passingReview(text: string): CandidateReview {
  return {
    calls: [],
    failures: [],
    review: {
      attempt: 1,
      grammar: { reason: null, valid: true },
      grammarId: GRAMMAR.id,
      passed: true,
      subject: { reason: null, valid: true },
      text,
    },
    usages: [],
  };
}

/** A rejected review of one text. */
function rejectedReview(text: string): CandidateReview {
  return {
    calls: [],
    failures: [`[1 One] '${text}': Not about the head`],
    review: {
      attempt: 1,
      grammar: { reason: null, valid: true },
      grammarId: GRAMMAR.id,
      passed: false,
      subject: { reason: "Not about the head", valid: false },
      text,
    },
    usages: [],
  };
}

describe(GrammarBranchService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(GrammarBranchService, {
      mocks: [CandidateReviewService, GenerationService, InferenceService],
      providers: [
        PromptService,
        { provide: AFFIRMATION_RETRY_DELAY, useValue: vi.fn<RetryDelay>() },
      ],
    });

    expect(instance).toBeInstanceOf(GrammarBranchService);
  });

  it("stores the id, grammar, rank, facet and text of every kept line", async () => {
    expect.hasAssertions();

    const inference = createMock<InferenceService>();

    inference.generateStructured.mockResolvedValue({
      output: { affirmations: ["I am strong", "I am calm", "I am free"] },
      usage: USAGE,
    });
    const { instance, mock } = await buildTestingModule(GrammarBranchService, {
      mocks: [CandidateReviewService, GenerationService],
      providers: [
        PromptService,
        { provide: InferenceService, useValue: inference },
        { provide: AFFIRMATION_RETRY_DELAY, useValue: vi.fn<RetryDelay>() },
      ],
    });

    mock(CandidateReviewService).reviewCandidate.mockImplementation(
      async ({ text }) => {
        await Promise.resolve();
        return passingReview(text);
      },
    );
    mock(GenerationService).addAffirmations.mockResolvedValue([
      "id-1",
      "id-2",
      "id-3",
    ]);

    const update = await instance.writeGrammar(branchInput());

    expect(mock(GenerationService).addAffirmations).toHaveBeenCalledWith(
      { subjectId: "subject-1", subjectType: "color" },
      "thread-1",
      {
        grammarId: "grammar-one",
        texts: ["I am strong", "I am calm", "I am free"],
      },
    );
    expect(update.storedAffirmations).toStrictEqual([
      {
        facetName: "facet 0",
        grammarId: "grammar-one",
        id: "id-1",
        rank: 1,
        text: "I am strong",
      },
      {
        facetName: "facet 1",
        grammarId: "grammar-one",
        id: "id-2",
        rank: 2,
        text: "I am calm",
      },
      {
        facetName: "facet 2",
        grammarId: "grammar-one",
        id: "id-3",
        rank: 3,
        text: "I am free",
      },
    ]);
  });

  it("asks a retry only for the facets that did not pass, and tags each kept line with the facet it was written for", async () => {
    expect.hasAssertions();

    const inference = createMock<InferenceService>();

    inference.generateStructured
      .mockResolvedValueOnce({
        output: { affirmations: ["I am strong", "I am calm", "I am free"] },
        usage: USAGE,
      })
      .mockResolvedValueOnce({
        output: { affirmations: ["I am at peace"] },
        usage: USAGE,
      });
    const { instance, mock } = await buildTestingModule(GrammarBranchService, {
      mocks: [CandidateReviewService, GenerationService],
      providers: [
        PromptService,
        { provide: InferenceService, useValue: inference },
        { provide: AFFIRMATION_RETRY_DELAY, useValue: vi.fn<RetryDelay>() },
      ],
    });

    mock(CandidateReviewService).reviewCandidate.mockImplementation(
      async ({ text }) => {
        await Promise.resolve();
        return text === "I am calm"
          ? rejectedReview(text)
          : passingReview(text);
      },
    );
    mock(GenerationService).addAffirmations.mockResolvedValue([
      "id-1",
      "id-2",
      "id-3",
    ]);

    const update = await instance.writeGrammar(branchInput());
    const retryMessages = inference.generateStructured.mock.calls.at(1)?.at(2);
    const retryPrompt = JSON.stringify(retryMessages);

    expect(retryPrompt).toContain("i1");
    expect(retryPrompt).not.toContain("i0");
    expect(retryPrompt).not.toContain("i2");
    expect(mock(GenerationService).addAffirmations).toHaveBeenCalledWith(
      expect.anything(),
      "thread-1",
      {
        grammarId: "grammar-one",
        texts: ["I am strong", "I am at peace", "I am free"],
      },
    );
    expect(
      update.storedAffirmations.map(({ facetName }) => facetName),
    ).toStrictEqual(["facet 0", "facet 1", "facet 2"]);
  });

  it("ties a candidate to its facet before dropping a text that cleans to nothing", async () => {
    expect.hasAssertions();

    const inference = createMock<InferenceService>();

    inference.generateStructured
      .mockResolvedValueOnce({
        output: { affirmations: ["...", "I am calm", "I am free"] },
        usage: USAGE,
      })
      .mockResolvedValueOnce({
        output: { affirmations: ["I am strong"] },
        usage: USAGE,
      });
    const { instance, mock } = await buildTestingModule(GrammarBranchService, {
      mocks: [CandidateReviewService, GenerationService],
      providers: [
        PromptService,
        { provide: InferenceService, useValue: inference },
        { provide: AFFIRMATION_RETRY_DELAY, useValue: vi.fn<RetryDelay>() },
      ],
    });

    mock(CandidateReviewService).reviewCandidate.mockImplementation(
      async ({ text }) => {
        await Promise.resolve();
        return passingReview(text);
      },
    );
    mock(GenerationService).addAffirmations.mockResolvedValue([
      "id-1",
      "id-2",
      "id-3",
    ]);

    const update = await instance.writeGrammar(branchInput());

    expect(
      update.storedAffirmations.map(({ facetName, text }) => [facetName, text]),
    ).toStrictEqual([
      ["facet 0", "I am strong"],
      ["facet 1", "I am calm"],
      ["facet 2", "I am free"],
    ]);
  });

  it("reports its outcome with the grammar's position, and stores nothing when no line passes", async () => {
    expect.hasAssertions();

    const inference = createMock<InferenceService>();

    inference.generateStructured.mockResolvedValue({
      output: { affirmations: ["I am strong"] },
      usage: USAGE,
    });
    const { instance, mock } = await buildTestingModule(GrammarBranchService, {
      mocks: [CandidateReviewService, GenerationService],
      providers: [
        PromptService,
        { provide: InferenceService, useValue: inference },
        { provide: AFFIRMATION_RETRY_DELAY, useValue: vi.fn<RetryDelay>() },
      ],
    });

    mock(CandidateReviewService).reviewCandidate.mockImplementation(
      async ({ text }) => {
        await Promise.resolve();
        return rejectedReview(text);
      },
    );

    const update = await instance.writeGrammar(
      branchInput({ grammarIndex: 2 }),
    );

    expect(mock(GenerationService).addAffirmations).not.toHaveBeenCalled();
    expect(update.storedAffirmations).toStrictEqual([]);
    expect(update.outcomes).toStrictEqual([
      {
        attempts: 6,
        exhausted: true,
        grammarId: "grammar-one",
        grammarIndex: 2,
        keptCount: 0,
        rejectedCount: 6,
      },
    ]);
    // Each attempt: one rejection and one shortfall (1 of 3 written).
    expect(update.validationFailures).toHaveLength(12);
    expect(inference.generateStructured).toHaveBeenCalledTimes(6);
  });

  it("waits between attempts, doubling from one second", async () => {
    expect.hasAssertions();

    const inference = createMock<InferenceService>();
    const retryDelay = vi.fn<(milliseconds: number) => Promise<void>>();

    retryDelay.mockResolvedValue(undefined);
    inference.generateStructured.mockResolvedValue({
      output: { affirmations: ["I am strong"] },
      usage: USAGE,
    });
    const { instance, mock } = await buildTestingModule(GrammarBranchService, {
      mocks: [CandidateReviewService, GenerationService],
      providers: [
        PromptService,
        { provide: InferenceService, useValue: inference },
        { provide: AFFIRMATION_RETRY_DELAY, useValue: retryDelay },
      ],
    });

    mock(CandidateReviewService).reviewCandidate.mockImplementation(
      async ({ text }) => {
        await Promise.resolve();
        return rejectedReview(text);
      },
    );

    await instance.writeGrammar(branchInput());

    expect(
      retryDelay.mock.calls.map(([milliseconds]) => milliseconds),
    ).toStrictEqual([1000, 2000, 4000, 8000, 10_000]);
  });

  it("hands the caller's signal to the model and its reviews, and starts no attempt after an abort", async () => {
    expect.hasAssertions();

    const controller = new AbortController();
    const inference = createMock<InferenceService>();
    const retryDelay = vi.fn<RetryDelay>();

    inference.generateStructured.mockImplementation(async () => {
      await Promise.resolve();
      controller.abort(new Error("run failed"));

      return {
        output: { affirmations: ["I am strong"] },
        usage: USAGE,
      };
    });
    const { instance, mock } = await buildTestingModule(GrammarBranchService, {
      mocks: [CandidateReviewService, GenerationService],
      providers: [
        PromptService,
        { provide: InferenceService, useValue: inference },
        { provide: AFFIRMATION_RETRY_DELAY, useValue: retryDelay },
      ],
    });

    mock(CandidateReviewService).reviewCandidate.mockImplementation(
      async ({ text }) => {
        await Promise.resolve();
        return rejectedReview(text);
      },
    );

    await instance.writeGrammar(branchInput({ signal: controller.signal }));

    expect(inference.generateStructured).toHaveBeenCalledTimes(1);
    expect(
      inference.generateStructured.mock.calls.map((call) => call[2].signal),
    ).toStrictEqual([controller.signal]);
    expect(mock(CandidateReviewService).reviewCandidate).toHaveBeenCalledWith(
      expect.objectContaining({ signal: controller.signal }),
    );
    expect(retryDelay).not.toHaveBeenCalled();
  });
});
