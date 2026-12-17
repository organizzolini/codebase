import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it, vi } from "vitest";

import { GenerationService } from "@codebase/affirmancy-db";
import { InferenceService } from "@codebase/inference";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { PromptService } from "../../../prompt/prompt.service";
import { CandidateReviewService } from "../candidate-review/candidate-review.service";
import { RetryDelayService } from "../retry-delay/retry-delay.service";

import { GrammarBranchService } from "./grammar-branch.service";

import type { CandidateReview } from "../../affirmation-graph.types";
import type {
  ClashRewriteInput,
  GrammarBranchInput,
} from "./grammar-branch.types";

const USAGE = { inputTokens: 100, outputTokens: 10, totalTokens: 110 };
const GRAMMAR = {
  emoji: "1",
  examples: [],
  id: "grammar-one",
  name: "One",
  note: "first",
};
const REWRITE_FACETS = [
  { imagery: "i0", lesson: "l0", name: "Ember" },
  { imagery: "i1", lesson: "l1", name: "Tide" },
];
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
    affirmations: [],
    document: "THE DOCUMENT",
    documentAnalysis: "THE BRIEF",
    facets: FACETS,
    grammar: GRAMMAR,
    grammarIndex: 2,
    subject: { name: "Head", typeName: "Color" },
    subjectId: "subject-1",
    subjectType: "color",
    swapFacet: () => undefined,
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

/** The input one rewrite of a clashing affirmation gets from the graph. */
function rewriteInput(
  overrides: Partial<ClashRewriteInput> = {},
): ClashRewriteInput {
  return {
    affirmations: [
      { facetName: "Ember", text: "I hold the sea" },
      { facetName: "Tide", text: "I hold the sea again" },
    ],
    assignedFacetName: "Tide",
    avoid: ["I hold the sea"],
    document: "THE DOCUMENT",
    documentAnalysis: "THE BRIEF",
    facets: REWRITE_FACETS,
    facetUsage: [
      { count: 1, facetName: "Ember" },
      { count: 0, facetName: "Tide" },
    ],
    grammar: GRAMMAR,
    replacing: {
      facetName: "Tide",
      grammarId: "grammar-one",
      id: "affirmation-2",
      rank: 2,
      text: "I hold the sea again",
    },
    subject: { name: "Head", typeName: "Color" },
    ...overrides,
  };
}

/** A review that passes or rejects the given text. */
function rewriteReview(text: string, passed: boolean): CandidateReview {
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

describe(GrammarBranchService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(GrammarBranchService, {
      mocks: [
        CandidateReviewService,
        GenerationService,
        RetryDelayService,
        InferenceService,
      ],
      providers: [PromptService],
    });

    expect(instance).toBeInstanceOf(GrammarBranchService);
  });

  // The creative tier's answer is parsed with the schema the service hands
  // it, so the periods a model adds are stripped there, as `rstrip` would.
  it("asks the creative tier for affirmations stripped of trailing periods", async () => {
    expect.hasAssertions();

    const inference = createMock<InferenceService>();

    inference.generateStructured.mockResolvedValue({
      output: { affirmations: ["I am strong", "I am calm", "I am free"] },
      usage: USAGE,
    });
    const { instance, mock } = await buildTestingModule(GrammarBranchService, {
      mocks: [CandidateReviewService, GenerationService, RetryDelayService],
      providers: [
        PromptService,
        { provide: InferenceService, useValue: inference },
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

    await instance.writeGrammar(branchInput());

    const [tier, schema] = inference.generateStructured.mock.calls[0] ?? [];

    expect(tier).toBe("creative");
    expect(
      schema?.parse({
        affirmations: ["I am free.", "I am free...", "I am. free", "Free?"],
      }),
    ).toStrictEqual({
      affirmations: ["I am free", "I am free", "I am. free", "Free?"],
    });
    expect(schema?.safeParse({ affirmations: [1] }).success).toBe(false);
    expect(schema?.safeParse({}).success).toBe(false);
  });

  it("stores the id, grammar, rank, facet and text of every kept affirmation", async () => {
    expect.hasAssertions();

    const inference = createMock<InferenceService>();

    inference.generateStructured.mockResolvedValue({
      output: { affirmations: ["I am strong", "I am calm", "I am free"] },
      usage: USAGE,
    });
    const { instance, mock } = await buildTestingModule(GrammarBranchService, {
      mocks: [CandidateReviewService, GenerationService, RetryDelayService],
      providers: [
        PromptService,
        { provide: InferenceService, useValue: inference },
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

  it("asks a retry only for the facets that did not pass, and tags each kept affirmation with the facet it was written for", async () => {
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
      mocks: [CandidateReviewService, GenerationService, RetryDelayService],
      providers: [
        PromptService,
        { provide: InferenceService, useValue: inference },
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

  it("shows a retry what was rejected and why, then writes from another facet after two rejections", async () => {
    expect.hasAssertions();

    const inference = createMock<InferenceService>();

    for (const affirmations of [
      ["I am strong", "I am calm", "I am free"],
      ["I am still"],
      ["I am the moon"],
    ]) {
      inference.generateStructured.mockResolvedValueOnce({
        output: { affirmations },
        usage: USAGE,
      });
    }

    const { instance, mock } = await buildTestingModule(GrammarBranchService, {
      mocks: [CandidateReviewService, GenerationService, RetryDelayService],
      providers: [
        PromptService,
        { provide: InferenceService, useValue: inference },
      ],
    });

    mock(CandidateReviewService).reviewCandidate.mockImplementation(
      async ({ text }) => {
        await Promise.resolve();
        return ["I am calm", "I am still"].includes(text)
          ? rejectedReview(text)
          : passingReview(text);
      },
    );
    mock(GenerationService).addAffirmations.mockResolvedValue([
      "id-1",
      "id-2",
      "id-3",
    ]);

    const swapFacet = vi.fn<GrammarBranchInput["swapFacet"]>(() => ({
      affirmations: [
        {
          facetName: "Moon",
          grammarId: "grammar-two",
          id: "id-9",
          rank: 1,
          text: "I hold the moon",
        },
      ],
      facet: { imagery: "i9", lesson: "l9", name: "Moon" },
    }));
    const update = await instance.writeGrammar(branchInput({ swapFacet }));
    const prompts = inference.generateStructured.mock.calls.map((call) =>
      JSON.stringify(call[2].input),
    );

    expect(prompts[0]).not.toContain("Rejected for this facet");
    expect(prompts[1]).toContain("I am calm");
    expect(prompts[1]).toContain("Not about the head");
    expect(swapFacet.mock.calls).toStrictEqual([["facet 1"]]);
    expect(prompts[2]).toContain("i9");
    expect(prompts[2]).toContain("I hold the moon");
    expect(prompts[2]).not.toContain("i1");
    expect(prompts[2]).not.toContain("I am calm");
    expect(
      update.storedAffirmations.map(({ facetName, text }) => [facetName, text]),
    ).toStrictEqual([
      ["facet 0", "I am strong"],
      ["Moon", "I am the moon"],
      ["facet 2", "I am free"],
    ]);
  });

  it("gives a swapped-in facet two rejections of its own, and keeps a facet when none is free", async () => {
    expect.hasAssertions();

    const inference = createMock<InferenceService>();

    inference.generateStructured.mockResolvedValue({
      output: { affirmations: ["I am strong"] },
      usage: USAGE,
    });
    const { instance, mock } = await buildTestingModule(GrammarBranchService, {
      mocks: [CandidateReviewService, GenerationService, RetryDelayService],
      providers: [
        PromptService,
        { provide: InferenceService, useValue: inference },
      ],
    });

    mock(CandidateReviewService).reviewCandidate.mockImplementation(
      async ({ text }) => {
        await Promise.resolve();
        return rejectedReview(text);
      },
    );

    const swapFacet = vi
      .fn<GrammarBranchInput["swapFacet"]>()
      .mockReturnValueOnce({
        affirmations: [],
        facet: { imagery: "i9", lesson: "l9", name: "Moon" },
      });

    const update = await instance.writeGrammar(
      branchInput({ facets: FACETS.slice(0, 1), swapFacet }),
    );

    // Attempts 1 and 2 fail on the first facet; 3 and 4 on the second, which then stays.
    expect(swapFacet.mock.calls).toStrictEqual([
      ["facet 0"],
      ["Moon"],
      ["Moon"],
    ]);
    expect(update.outcomes[0]).toMatchObject({ attempts: 6, exhausted: true });
    expect(
      JSON.stringify(inference.generateStructured.mock.calls.at(-1)?.[2]),
    ).toContain("i9");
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
      mocks: [CandidateReviewService, GenerationService, RetryDelayService],
      providers: [
        PromptService,
        { provide: InferenceService, useValue: inference },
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

  it("reports its outcome with the grammar's position, and stores nothing when no affirmation passes", async () => {
    expect.hasAssertions();

    const inference = createMock<InferenceService>();

    inference.generateStructured.mockResolvedValue({
      output: { affirmations: ["I am strong"] },
      usage: USAGE,
    });
    const { instance, mock } = await buildTestingModule(GrammarBranchService, {
      mocks: [CandidateReviewService, GenerationService, RetryDelayService],
      providers: [
        PromptService,
        { provide: InferenceService, useValue: inference },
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

  it("waits after each failed attempt, with the number of attempts so far", async () => {
    expect.hasAssertions();

    const inference = createMock<InferenceService>();

    inference.generateStructured.mockResolvedValue({
      output: { affirmations: ["I am strong"] },
      usage: USAGE,
    });
    const { instance, mock } = await buildTestingModule(GrammarBranchService, {
      mocks: [CandidateReviewService, GenerationService, RetryDelayService],
      providers: [
        PromptService,
        { provide: InferenceService, useValue: inference },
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
      mock(RetryDelayService).wait.mock.calls.map(([attempts]) => attempts),
    ).toStrictEqual([1, 2, 3, 4, 5]);
  });

  it("hands the caller's signal to the model and its reviews, and starts no attempt after an abort", async () => {
    expect.hasAssertions();

    const controller = new AbortController();
    const inference = createMock<InferenceService>();

    inference.generateStructured.mockImplementation(async () => {
      await Promise.resolve();
      controller.abort(new Error("run failed"));

      return {
        output: { affirmations: ["I am strong"] },
        usage: USAGE,
      };
    });
    const { instance, mock } = await buildTestingModule(GrammarBranchService, {
      mocks: [CandidateReviewService, GenerationService, RetryDelayService],
      providers: [
        PromptService,
        { provide: InferenceService, useValue: inference },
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
    expect(mock(RetryDelayService).wait).not.toHaveBeenCalled();
  });

  it("updates the affirmation in place and returns it with its id, grammar, rank and facet", async () => {
    expect.hasAssertions();

    const inference = createMock<InferenceService>();

    inference.generateStructured.mockResolvedValue({
      output: { affirmation: "I rest in the tide", facetName: "Tide" },
      usage: USAGE,
    });
    const { instance, mock } = await buildTestingModule(GrammarBranchService, {
      mocks: [CandidateReviewService, GenerationService, RetryDelayService],
      providers: [
        PromptService,
        { provide: InferenceService, useValue: inference },
      ],
    });

    mock(CandidateReviewService).reviewCandidate.mockResolvedValue(
      rewriteReview("I rest in the tide", true),
    );

    const update = await instance.rewriteAffirmation(rewriteInput());

    expect(mock(GenerationService).updateText).toHaveBeenCalledWith(
      "affirmation-2",
      "I rest in the tide",
    );
    expect(update.storedAffirmations).toStrictEqual([
      {
        facetName: "Tide",
        grammarId: "grammar-one",
        id: "affirmation-2",
        rank: 2,
        text: "I rest in the tide",
      },
    ]);
    expect(update.rewrittenCount).toBe(1);
  });

  it("tags the affirmation with the facet the rewrite names when it is a known facet", async () => {
    expect.hasAssertions();

    const inference = createMock<InferenceService>();

    inference.generateStructured.mockResolvedValue({
      output: { affirmation: "I warm the dark", facetName: "Ember" },
      usage: USAGE,
    });
    const { instance, mock } = await buildTestingModule(GrammarBranchService, {
      mocks: [CandidateReviewService, GenerationService, RetryDelayService],
      providers: [
        PromptService,
        { provide: InferenceService, useValue: inference },
      ],
    });

    mock(CandidateReviewService).reviewCandidate.mockResolvedValue(
      rewriteReview("I warm the dark", true),
    );

    const update = await instance.rewriteAffirmation(rewriteInput());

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
    const { instance, mock } = await buildTestingModule(GrammarBranchService, {
      mocks: [CandidateReviewService, GenerationService, RetryDelayService],
      providers: [
        PromptService,
        { provide: InferenceService, useValue: inference },
      ],
    });

    mock(CandidateReviewService).reviewCandidate.mockResolvedValue(
      rewriteReview("I warm the dark", true),
    );

    const update = await instance.rewriteAffirmation(rewriteInput());

    expect(
      update.storedAffirmations.map(({ facetName }) => facetName),
    ).toStrictEqual(["Tide"]);
  });

  it("stores the rewrite without a facet tag when neither the affirmation nor the rewrite has a known one", async () => {
    expect.hasAssertions();

    const inference = createMock<InferenceService>();

    inference.generateStructured.mockResolvedValue({
      output: { affirmation: "I warm the dark", facetName: "Invented" },
      usage: USAGE,
    });
    const { instance, mock } = await buildTestingModule(GrammarBranchService, {
      mocks: [CandidateReviewService, GenerationService, RetryDelayService],
      providers: [
        PromptService,
        { provide: InferenceService, useValue: inference },
      ],
    });

    mock(CandidateReviewService).reviewCandidate.mockResolvedValue(
      rewriteReview("I warm the dark", true),
    );

    const update = await instance.rewriteAffirmation(
      rewriteInput({
        replacing: {
          grammarId: "grammar-one",
          id: "affirmation-2",
          rank: 2,
          text: "I hold the sea again",
        },
      }),
    );

    expect(update.storedAffirmations).toStrictEqual([
      {
        grammarId: "grammar-one",
        id: "affirmation-2",
        rank: 2,
        text: "I warm the dark",
      },
    ]);
  });

  it("keeps the original text when every attempt fails validation", async () => {
    expect.hasAssertions();

    const inference = createMock<InferenceService>();

    inference.generateStructured.mockResolvedValue({
      output: { affirmation: "I hold the sea", facetName: "Tide" },
      usage: USAGE,
    });
    const { instance, mock } = await buildTestingModule(GrammarBranchService, {
      mocks: [CandidateReviewService, GenerationService, RetryDelayService],
      providers: [
        PromptService,
        { provide: InferenceService, useValue: inference },
      ],
    });

    mock(CandidateReviewService).reviewCandidate.mockResolvedValue(
      rewriteReview("I hold the sea", false),
    );

    const update = await instance.rewriteAffirmation(rewriteInput());

    expect(inference.generateStructured).toHaveBeenCalledTimes(6);
    expect(mock(GenerationService).updateText).not.toHaveBeenCalled();
    expect(update.storedAffirmations).toStrictEqual([]);
    expect(update.rewrittenCount).toBe(0);
    expect(update.validationFailures).toHaveLength(6);
    expect(mock(RetryDelayService).wait).toHaveBeenCalledTimes(5);
  });

  it("tries again after a rejection and keeps the first rewrite that passes", async () => {
    expect.hasAssertions();

    const inference = createMock<InferenceService>();

    inference.generateStructured
      .mockResolvedValueOnce({
        output: { affirmation: "I hold the sea", facetName: "Tide" },
        usage: USAGE,
      })
      .mockResolvedValueOnce({
        output: { affirmation: "I rest in the tide", facetName: "Tide" },
        usage: USAGE,
      });
    const { instance, mock } = await buildTestingModule(GrammarBranchService, {
      mocks: [CandidateReviewService, GenerationService, RetryDelayService],
      providers: [
        PromptService,
        { provide: InferenceService, useValue: inference },
      ],
    });

    mock(CandidateReviewService)
      .reviewCandidate.mockResolvedValueOnce(
        rewriteReview("I hold the sea", false),
      )
      .mockResolvedValueOnce(rewriteReview("I rest in the tide", true));

    const update = await instance.rewriteAffirmation(rewriteInput());

    expect(mock(GenerationService).updateText).toHaveBeenCalledTimes(1);
    expect(mock(GenerationService).updateText).toHaveBeenCalledWith(
      "affirmation-2",
      "I rest in the tide",
    );
    expect(
      JSON.stringify(inference.generateStructured.mock.calls.at(1)?.[2]),
    ).toContain("Not about the head");
    expect(mock(RetryDelayService).wait).toHaveBeenCalledTimes(1);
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
    const { instance, mock } = await buildTestingModule(GrammarBranchService, {
      mocks: [CandidateReviewService, GenerationService, RetryDelayService],
      providers: [
        PromptService,
        { provide: InferenceService, useValue: inference },
      ],
    });

    const update = await instance.rewriteAffirmation(rewriteInput());

    expect(mock(CandidateReviewService).reviewCandidate).not.toHaveBeenCalled();
    expect(update.rewrittenCount).toBe(0);
    expect(update.validationFailures).toHaveLength(6);
  });

  it("hands the caller's signal to the rewrite and its review, and starts no attempt after an abort", async () => {
    expect.hasAssertions();

    const controller = new AbortController();
    const inference = createMock<InferenceService>();

    inference.generateStructured.mockImplementation(async () => {
      await Promise.resolve();
      controller.abort(new Error("run failed"));

      return {
        output: { affirmation: "I rest in the tide", facetName: "Tide" },
        usage: USAGE,
      };
    });
    const { instance, mock } = await buildTestingModule(GrammarBranchService, {
      mocks: [CandidateReviewService, GenerationService, RetryDelayService],
      providers: [
        PromptService,
        { provide: InferenceService, useValue: inference },
      ],
    });

    mock(CandidateReviewService).reviewCandidate.mockResolvedValue(
      rewriteReview("I rest in the tide", false),
    );

    await instance.rewriteAffirmation(
      rewriteInput({ signal: controller.signal }),
    );

    expect(inference.generateStructured).toHaveBeenCalledTimes(1);
    expect(
      inference.generateStructured.mock.calls.map((call) => call[2].signal),
    ).toStrictEqual([controller.signal]);
    expect(mock(CandidateReviewService).reviewCandidate).toHaveBeenCalledWith(
      expect.objectContaining({ signal: controller.signal }),
    );
    expect(mock(RetryDelayService).wait).not.toHaveBeenCalled();
  });

  it("keeps the affirmation and records the failure when the rewrite call throws", async () => {
    expect.hasAssertions();

    const inference = createMock<InferenceService>();

    inference.generateStructured
      .mockResolvedValueOnce({
        output: { affirmation: "I hold the tide", facetName: "Tide" },
        usage: USAGE,
      })
      .mockRejectedValueOnce(new Error("the model timed out"));
    const { instance, mock } = await buildTestingModule(GrammarBranchService, {
      mocks: [CandidateReviewService, GenerationService, RetryDelayService],
      providers: [
        PromptService,
        { provide: InferenceService, useValue: inference },
      ],
    });

    mock(CandidateReviewService).reviewCandidate.mockResolvedValue(
      rewriteReview("I hold the tide", false),
    );

    const update = await instance.rewriteAffirmation(rewriteInput());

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
    const { instance } = await buildTestingModule(GrammarBranchService, {
      mocks: [CandidateReviewService, GenerationService, RetryDelayService],
      providers: [
        PromptService,
        { provide: InferenceService, useValue: inference },
      ],
    });

    await expect(
      instance.rewriteAffirmation(rewriteInput({ signal: controller.signal })),
    ).rejects.toThrow("the model timed out");
  });

  it("still throws when the database fails to store a passing rewrite", async () => {
    expect.hasAssertions();

    const inference = createMock<InferenceService>();

    inference.generateStructured.mockResolvedValue({
      output: { affirmation: "I rest in the tide", facetName: "Tide" },
      usage: USAGE,
    });
    const { instance, mock } = await buildTestingModule(GrammarBranchService, {
      mocks: [CandidateReviewService, GenerationService, RetryDelayService],
      providers: [
        PromptService,
        { provide: InferenceService, useValue: inference },
      ],
    });

    mock(CandidateReviewService).reviewCandidate.mockResolvedValue(
      rewriteReview("I rest in the tide", true),
    );
    mock(GenerationService).updateText.mockRejectedValue(
      new Error("database down"),
    );

    await expect(instance.rewriteAffirmation(rewriteInput())).rejects.toThrow(
      "database down",
    );
  });

  it("asks the rewrite prompt for the facet assigned to the affirmation", async () => {
    expect.hasAssertions();

    const inference = createMock<InferenceService>();

    inference.generateStructured.mockResolvedValue({
      output: { affirmation: "I rest in the tide", facetName: "Tide" },
      usage: USAGE,
    });
    const { instance, mock } = await buildTestingModule(GrammarBranchService, {
      mocks: [CandidateReviewService, GenerationService, RetryDelayService],
      providers: [
        PromptService,
        { provide: InferenceService, useValue: inference },
      ],
    });

    mock(CandidateReviewService).reviewCandidate.mockResolvedValue(
      rewriteReview("I rest in the tide", true),
    );

    await instance.rewriteAffirmation(
      rewriteInput({ assignedFacetName: "Tide" }),
    );

    expect(
      JSON.stringify(inference.generateStructured.mock.calls.at(0)?.at(2)),
    ).toContain("i1");
  });

  it("cleans each written text of leading symbols and trailing punctuation, keeping ! and ? and every script", async () => {
    expect.hasAssertions();

    const inference = createMock<InferenceService>();

    inference.generateStructured.mockResolvedValue({
      output: {
        affirmations: [
          "✨ I begin anew.",
          "- I welcome the day!",
          "  אלף, I am 1 with the 'Fool'",
        ],
      },
      usage: USAGE,
    });
    const { instance, mock } = await buildTestingModule(GrammarBranchService, {
      mocks: [CandidateReviewService, GenerationService, RetryDelayService],
      providers: [
        PromptService,
        { provide: InferenceService, useValue: inference },
      ],
    });

    mock(CandidateReviewService).reviewCandidate.mockImplementation(
      async ({ text }) => {
        await Promise.resolve();
        return passingReview(text);
      },
    );
    mock(GenerationService).addAffirmations.mockResolvedValue(["a", "b", "c"]);

    await instance.writeGrammar(branchInput());

    expect(
      mock(CandidateReviewService).reviewCandidate.mock.calls.map(
        ([{ text }]) => text,
      ),
    ).toStrictEqual([
      "I begin anew",
      "I welcome the day!",
      "אלף, I am 1 with the 'Fool",
    ]);
  });

  it("keeps a question mark and drops other trailing punctuation", async () => {
    expect.hasAssertions();

    const inference = createMock<InferenceService>();

    inference.generateStructured.mockResolvedValue({
      output: { affirmations: ["Do I trust the path?..", "I am 1", "I am 2"] },
      usage: USAGE,
    });
    const { instance, mock } = await buildTestingModule(GrammarBranchService, {
      mocks: [CandidateReviewService, GenerationService, RetryDelayService],
      providers: [
        PromptService,
        { provide: InferenceService, useValue: inference },
      ],
    });

    mock(CandidateReviewService).reviewCandidate.mockImplementation(
      async ({ text }) => {
        await Promise.resolve();
        return passingReview(text);
      },
    );
    mock(GenerationService).addAffirmations.mockResolvedValue(["a", "b", "c"]);

    await instance.writeGrammar(branchInput());

    expect(
      mock(CandidateReviewService).reviewCandidate.mock.calls[0]?.[0].text,
    ).toBe("Do I trust the path?");
  });

  it("records how many of the wanted affirmations an attempt wrote", async () => {
    expect.hasAssertions();

    const inference = createMock<InferenceService>();

    inference.generateStructured
      .mockResolvedValueOnce({ output: { affirmations: [] }, usage: USAGE })
      .mockResolvedValue({
        output: { affirmations: ["I am strong"] },
        usage: USAGE,
      });
    const { instance, mock } = await buildTestingModule(GrammarBranchService, {
      mocks: [CandidateReviewService, GenerationService, RetryDelayService],
      providers: [
        PromptService,
        { provide: InferenceService, useValue: inference },
      ],
    });

    mock(CandidateReviewService).reviewCandidate.mockImplementation(
      async ({ text }) => {
        await Promise.resolve();
        return passingReview(text);
      },
    );
    mock(GenerationService).addAffirmations.mockResolvedValue(["a", "b", "c"]);

    const update = await instance.writeGrammar(branchInput());

    expect(update.validationFailures).toStrictEqual([
      "[1 One] no affirmations were written",
      "[1 One] 1 of 3 wanted affirmations were written",
      "[1 One] 1 of 2 wanted affirmations were written",
    ]);
  });

  it("reports no token usage when the run has already aborted", async () => {
    expect.hasAssertions();

    const controller = new AbortController();

    controller.abort(new Error("run failed"));
    const { instance } = await buildTestingModule(GrammarBranchService, {
      mocks: [
        CandidateReviewService,
        GenerationService,
        RetryDelayService,
        InferenceService,
      ],
      providers: [PromptService],
    });

    const update = await instance.writeGrammar(
      branchInput({ signal: controller.signal }),
    );

    expect(update.tokenUsage).toStrictEqual({
      inputTokens: 0,
      outputTokens: 0,
      totalTokens: 0,
    });
  });

  it("fails when the store returns more ids than there are texts", async () => {
    expect.hasAssertions();

    const inference = createMock<InferenceService>();

    inference.generateStructured.mockResolvedValue({
      output: { affirmations: ["I am strong", "I am calm", "I am free"] },
      usage: USAGE,
    });
    const { instance, mock } = await buildTestingModule(GrammarBranchService, {
      mocks: [CandidateReviewService, GenerationService, RetryDelayService],
      providers: [
        PromptService,
        { provide: InferenceService, useValue: inference },
      ],
    });

    mock(CandidateReviewService).reviewCandidate.mockImplementation(
      async ({ text }) => {
        await Promise.resolve();
        return passingReview(text);
      },
    );
    mock(GenerationService).addAffirmations.mockResolvedValue([
      "a",
      "b",
      "c",
      "d",
    ]);

    await expect(instance.writeGrammar(branchInput())).rejects.toThrow(
      "There is no text for the stored affirmation d",
    );
  });

  it("records the text of a rewrite call that throws something that is not an error", async () => {
    expect.hasAssertions();

    const inference = createMock<InferenceService>();

    inference.generateStructured.mockRejectedValue("the model timed out");
    const { instance } = await buildTestingModule(GrammarBranchService, {
      mocks: [CandidateReviewService, GenerationService, RetryDelayService],
      providers: [
        PromptService,
        { provide: InferenceService, useValue: inference },
      ],
    });

    const update = await instance.rewriteAffirmation(rewriteInput());

    expect(update.validationFailures).toStrictEqual([
      "Rewrite of 'I hold the sea again' failed: the model timed out",
    ]);
  });
});
