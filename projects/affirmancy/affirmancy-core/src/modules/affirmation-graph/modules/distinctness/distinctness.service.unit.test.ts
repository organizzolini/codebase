import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it, vi } from "vitest";

import { GenerationService } from "@codebase/affirmancy-db";
import { InferenceService } from "@codebase/inference";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { PromptService } from "../../../prompt/prompt.service";
import { AFFIRMATION_RETRY_DELAY } from "../../affirmation-graph.constants";
import { CandidateReviewService } from "../candidate-review/candidate-review.service";

import { DistinctnessService } from "./distinctness.service";

import type {
  CandidateReview,
  RetryDelay,
} from "../../affirmation-graph.types";
import type { ClashRewriteInput } from "./distinctness.types";

const USAGE = { inputTokens: 100, outputTokens: 10, totalTokens: 110 };
const GRAMMAR = {
  emoji: "1",
  examples: [],
  id: "grammar-one",
  name: "One",
  note: "first",
};
const FACETS = [
  { imagery: "i0", lesson: "l0", name: "Ember" },
  { imagery: "i1", lesson: "l1", name: "Tide" },
];

/** A review that passes or rejects the given text. */
function review(text: string, passed: boolean): CandidateReview {
  return {
    calls: [],
    failures: passed ? [] : [`[1 One] '${text}': Not about the head`],
    review: {
      attempt: 1,
      grammar: { reason: null, valid: true },
      grammarId: GRAMMAR.id,
      passed,
      subject: { reason: passed ? null : "Not about the head", valid: passed },
      text,
    },
    usages: [],
  };
}

/** The input one rewrite of a clashing line gets from the graph. */
function rewriteInput(
  overrides: Partial<ClashRewriteInput> = {},
): ClashRewriteInput {
  return {
    affirmations: [
      { id: "line-1", text: "I hold the sea" },
      { id: "line-2", text: "I hold the sea again" },
    ],
    assignedFacetName: "Tide",
    avoid: ["I hold the sea"],
    document: "THE DOCUMENT",
    documentAnalysis: "THE BRIEF",
    facets: FACETS,
    facetUsage: [
      { count: 1, facetName: "Ember" },
      { count: 0, facetName: "Tide" },
    ],
    grammar: GRAMMAR,
    replacing: {
      facetName: "Tide",
      grammarId: "grammar-one",
      id: "line-2",
      rank: 2,
      text: "I hold the sea again",
    },
    subject: { name: "Head", typeName: "Color" },
    ...overrides,
  };
}

describe(DistinctnessService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(DistinctnessService, {
      mocks: [CandidateReviewService, GenerationService, InferenceService],
      providers: [
        PromptService,
        { provide: AFFIRMATION_RETRY_DELAY, useValue: vi.fn<RetryDelay>() },
      ],
    });

    expect(instance).toBeInstanceOf(DistinctnessService);
  });

  it("updates the line in place and returns it with its id, grammar, rank and facet", async () => {
    expect.hasAssertions();

    const inference = createMock<InferenceService>();

    inference.generateStructured.mockResolvedValue({
      output: { affirmation: "I rest in the tide", facetName: "Tide" },
      usage: USAGE,
    });
    const { instance, mock } = await buildTestingModule(DistinctnessService, {
      mocks: [CandidateReviewService, GenerationService],
      providers: [
        PromptService,
        { provide: InferenceService, useValue: inference },
        { provide: AFFIRMATION_RETRY_DELAY, useValue: vi.fn<RetryDelay>() },
      ],
    });

    mock(CandidateReviewService).reviewCandidate.mockResolvedValue(
      review("I rest in the tide", true),
    );

    const update = await instance.rewriteClash(rewriteInput());

    expect(mock(GenerationService).updateText).toHaveBeenCalledWith(
      "line-2",
      "I rest in the tide",
    );
    expect(update.storedAffirmations).toStrictEqual([
      {
        facetName: "Tide",
        grammarId: "grammar-one",
        id: "line-2",
        rank: 2,
        text: "I rest in the tide",
      },
    ]);
    expect(update.rewrittenCount).toBe(1);
  });

  it("tags the line with the facet the rewrite names when it is a known facet", async () => {
    expect.hasAssertions();

    const inference = createMock<InferenceService>();

    inference.generateStructured.mockResolvedValue({
      output: { affirmation: "I warm the dark", facetName: "Ember" },
      usage: USAGE,
    });
    const { instance, mock } = await buildTestingModule(DistinctnessService, {
      mocks: [CandidateReviewService, GenerationService],
      providers: [
        PromptService,
        { provide: InferenceService, useValue: inference },
        { provide: AFFIRMATION_RETRY_DELAY, useValue: vi.fn<RetryDelay>() },
      ],
    });

    mock(CandidateReviewService).reviewCandidate.mockResolvedValue(
      review("I warm the dark", true),
    );

    const update = await instance.rewriteClash(rewriteInput());

    expect(
      update.storedAffirmations.map(({ facetName }) => facetName),
    ).toStrictEqual(["Ember"]);
  });

  it("keeps the old facet tag when the rewrite names no known facet", async () => {
    expect.hasAssertions();

    const inference = createMock<InferenceService>();

    inference.generateStructured.mockResolvedValue({
      output: { affirmation: "I warm the dark", facetName: "Invented" },
      usage: USAGE,
    });
    const { instance, mock } = await buildTestingModule(DistinctnessService, {
      mocks: [CandidateReviewService, GenerationService],
      providers: [
        PromptService,
        { provide: InferenceService, useValue: inference },
        { provide: AFFIRMATION_RETRY_DELAY, useValue: vi.fn<RetryDelay>() },
      ],
    });

    mock(CandidateReviewService).reviewCandidate.mockResolvedValue(
      review("I warm the dark", true),
    );

    const update = await instance.rewriteClash(rewriteInput());

    expect(
      update.storedAffirmations.map(({ facetName }) => facetName),
    ).toStrictEqual(["Tide"]);
  });

  it("stores the rewrite without a facet tag when neither the line nor the rewrite has a known one", async () => {
    expect.hasAssertions();

    const inference = createMock<InferenceService>();

    inference.generateStructured.mockResolvedValue({
      output: { affirmation: "I warm the dark", facetName: "Invented" },
      usage: USAGE,
    });
    const { instance, mock } = await buildTestingModule(DistinctnessService, {
      mocks: [CandidateReviewService, GenerationService],
      providers: [
        PromptService,
        { provide: InferenceService, useValue: inference },
        { provide: AFFIRMATION_RETRY_DELAY, useValue: vi.fn<RetryDelay>() },
      ],
    });

    mock(CandidateReviewService).reviewCandidate.mockResolvedValue(
      review("I warm the dark", true),
    );

    const update = await instance.rewriteClash(
      rewriteInput({
        replacing: {
          grammarId: "grammar-one",
          id: "line-2",
          rank: 2,
          text: "I hold the sea again",
        },
      }),
    );

    expect(update.storedAffirmations).toStrictEqual([
      {
        grammarId: "grammar-one",
        id: "line-2",
        rank: 2,
        text: "I warm the dark",
      },
    ]);
  });

  it("keeps the original text when every attempt fails validation", async () => {
    expect.hasAssertions();

    const inference = createMock<InferenceService>();
    const retryDelay = vi.fn<RetryDelay>();

    inference.generateStructured.mockResolvedValue({
      output: { affirmation: "I hold the sea", facetName: "Tide" },
      usage: USAGE,
    });
    const { instance, mock } = await buildTestingModule(DistinctnessService, {
      mocks: [CandidateReviewService, GenerationService],
      providers: [
        PromptService,
        { provide: InferenceService, useValue: inference },
        { provide: AFFIRMATION_RETRY_DELAY, useValue: retryDelay },
      ],
    });

    mock(CandidateReviewService).reviewCandidate.mockResolvedValue(
      review("I hold the sea", false),
    );

    const update = await instance.rewriteClash(rewriteInput());

    expect(inference.generateStructured).toHaveBeenCalledTimes(6);
    expect(mock(GenerationService).updateText).not.toHaveBeenCalled();
    expect(update.storedAffirmations).toStrictEqual([]);
    expect(update.rewrittenCount).toBe(0);
    expect(update.validationFailures).toHaveLength(6);
    expect(retryDelay).toHaveBeenCalledTimes(5);
  });

  it("tries again after a rejection and keeps the first rewrite that passes", async () => {
    expect.hasAssertions();

    const inference = createMock<InferenceService>();
    const retryDelay = vi.fn<RetryDelay>();

    inference.generateStructured
      .mockResolvedValueOnce({
        output: { affirmation: "I hold the sea", facetName: "Tide" },
        usage: USAGE,
      })
      .mockResolvedValueOnce({
        output: { affirmation: "I rest in the tide", facetName: "Tide" },
        usage: USAGE,
      });
    const { instance, mock } = await buildTestingModule(DistinctnessService, {
      mocks: [CandidateReviewService, GenerationService],
      providers: [
        PromptService,
        { provide: InferenceService, useValue: inference },
        { provide: AFFIRMATION_RETRY_DELAY, useValue: retryDelay },
      ],
    });

    mock(CandidateReviewService)
      .reviewCandidate.mockResolvedValueOnce(review("I hold the sea", false))
      .mockResolvedValueOnce(review("I rest in the tide", true));

    const update = await instance.rewriteClash(rewriteInput());

    expect(mock(GenerationService).updateText).toHaveBeenCalledTimes(1);
    expect(mock(GenerationService).updateText).toHaveBeenCalledWith(
      "line-2",
      "I rest in the tide",
    );
    expect(retryDelay).toHaveBeenCalledTimes(1);
    expect(update.rewrittenCount).toBe(1);
    expect(update.tokenUsage).toStrictEqual({
      inputTokens: 200,
      outputTokens: 20,
      totalTokens: 220,
    });
  });

  it("counts a blank rewrite as a failed try without validating it", async () => {
    expect.hasAssertions();

    const inference = createMock<InferenceService>();

    inference.generateStructured.mockResolvedValue({
      output: { affirmation: "...", facetName: "Tide" },
      usage: USAGE,
    });
    const { instance, mock } = await buildTestingModule(DistinctnessService, {
      mocks: [CandidateReviewService, GenerationService],
      providers: [
        PromptService,
        { provide: InferenceService, useValue: inference },
        { provide: AFFIRMATION_RETRY_DELAY, useValue: vi.fn<RetryDelay>() },
      ],
    });

    const update = await instance.rewriteClash(rewriteInput());

    expect(mock(CandidateReviewService).reviewCandidate).not.toHaveBeenCalled();
    expect(update.rewrittenCount).toBe(0);
    expect(update.validationFailures).toHaveLength(6);
  });

  it("hands the caller's signal to the rewrite and its review, and starts no attempt after an abort", async () => {
    expect.hasAssertions();

    const controller = new AbortController();
    const inference = createMock<InferenceService>();
    const retryDelay = vi.fn<RetryDelay>();

    inference.generateStructured.mockImplementation(async () => {
      await Promise.resolve();
      controller.abort(new Error("run failed"));

      return {
        output: { affirmation: "I rest in the tide", facetName: "Tide" },
        usage: USAGE,
      };
    });
    const { instance, mock } = await buildTestingModule(DistinctnessService, {
      mocks: [CandidateReviewService, GenerationService],
      providers: [
        PromptService,
        { provide: InferenceService, useValue: inference },
        { provide: AFFIRMATION_RETRY_DELAY, useValue: retryDelay },
      ],
    });

    mock(CandidateReviewService).reviewCandidate.mockResolvedValue(
      review("I rest in the tide", false),
    );

    await instance.rewriteClash(rewriteInput({ signal: controller.signal }));

    expect(inference.generateStructured).toHaveBeenCalledTimes(1);
    expect(
      inference.generateStructured.mock.calls.map((call) => call[2].signal),
    ).toStrictEqual([controller.signal]);
    expect(mock(CandidateReviewService).reviewCandidate).toHaveBeenCalledWith(
      expect.objectContaining({ signal: controller.signal }),
    );
    expect(retryDelay).not.toHaveBeenCalled();
  });

  it("keeps the line and records the failure when the rewrite call throws", async () => {
    expect.hasAssertions();

    const inference = createMock<InferenceService>();

    inference.generateStructured
      .mockResolvedValueOnce({
        output: { affirmation: "I hold the tide", facetName: "Tide" },
        usage: USAGE,
      })
      .mockRejectedValueOnce(new Error("the model timed out"));
    const { instance, mock } = await buildTestingModule(DistinctnessService, {
      mocks: [CandidateReviewService, GenerationService],
      providers: [
        PromptService,
        { provide: InferenceService, useValue: inference },
        { provide: AFFIRMATION_RETRY_DELAY, useValue: vi.fn<RetryDelay>() },
      ],
    });

    mock(CandidateReviewService).reviewCandidate.mockResolvedValue(
      review("I hold the tide", false),
    );

    const update = await instance.rewriteClash(rewriteInput());

    expect(inference.generateStructured).toHaveBeenCalledTimes(2);
    expect(mock(GenerationService).updateText).not.toHaveBeenCalled();
    expect(update).toMatchObject({
      rewrittenCount: 0,
      storedAffirmations: [],
      tokenUsage: USAGE,
    });
    expect(update.modelCalls).toHaveLength(1);
    expect(update.validationFailures).toContain(
      "Rewrite of 'I hold the sea again' failed: the model timed out",
    );
  });

  it("rethrows a failed rewrite call when the run has already aborted", async () => {
    expect.hasAssertions();

    const controller = new AbortController();
    const inference = createMock<InferenceService>();

    inference.generateStructured.mockImplementation(async () => {
      await Promise.resolve();
      controller.abort(new Error("run failed"));

      throw new Error("the model timed out");
    });
    const { instance } = await buildTestingModule(DistinctnessService, {
      mocks: [CandidateReviewService, GenerationService],
      providers: [
        PromptService,
        { provide: InferenceService, useValue: inference },
        { provide: AFFIRMATION_RETRY_DELAY, useValue: vi.fn<RetryDelay>() },
      ],
    });

    await expect(
      instance.rewriteClash(rewriteInput({ signal: controller.signal })),
    ).rejects.toThrow("the model timed out");
  });

  it("still throws when the database fails to store a passing rewrite", async () => {
    expect.hasAssertions();

    const inference = createMock<InferenceService>();

    inference.generateStructured.mockResolvedValue({
      output: { affirmation: "I rest in the tide", facetName: "Tide" },
      usage: USAGE,
    });
    const { instance, mock } = await buildTestingModule(DistinctnessService, {
      mocks: [CandidateReviewService, GenerationService],
      providers: [
        PromptService,
        { provide: InferenceService, useValue: inference },
        { provide: AFFIRMATION_RETRY_DELAY, useValue: vi.fn<RetryDelay>() },
      ],
    });

    mock(CandidateReviewService).reviewCandidate.mockResolvedValue(
      review("I rest in the tide", true),
    );
    mock(GenerationService).updateText.mockRejectedValue(
      new Error("database down"),
    );

    await expect(instance.rewriteClash(rewriteInput())).rejects.toThrow(
      "database down",
    );
  });
});
