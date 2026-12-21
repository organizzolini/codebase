import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import { InferenceService } from "@codebase/inference";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { PromptService } from "../../../prompt/prompt.service";

import { CandidateReviewService } from "./candidate-review.service";

const USAGE = { inputTokens: 200, outputTokens: 20, totalTokens: 220 };
const GRAMMAR = {
  emoji: "1",
  examples: [],
  id: "one",
  name: "One",
  note: "first",
};

describe(CandidateReviewService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(CandidateReviewService, {
      mocks: [InferenceService],
      providers: [PromptService],
    });

    expect(instance).toBeInstanceOf(CandidateReviewService);
  });

  it("passes a text both validators accept", async () => {
    const inference = createMock<InferenceService>();

    inference.generateStructured.mockResolvedValue({
      output: { reason: "Fits", valid: true },
      usage: USAGE,
    });
    const { instance } = await buildTestingModule(CandidateReviewService, {
      mocks: [],
      providers: [
        PromptService,
        { provide: InferenceService, useValue: inference },
      ],
    });

    const review = await instance.reviewCandidate({
      attempt: 1,
      document: "THE DOCUMENT",
      grammar: GRAMMAR,
      subject: { name: "Head", typeName: "Color" },
      text: "I am free",
    });

    expect(review.review).toMatchObject({
      attempt: 1,
      grammarId: "one",
      passed: true,
      text: "I am free",
    });
    expect(review.failures).toStrictEqual([]);
    expect(review.calls.map(({ stage }) => stage)).toStrictEqual([
      "validate_grammar",
      "validate_subject",
    ]);
  });

  // The verdict the validator tier is asked for puts its reason first and
  // refuses one without it, so a rejection always says why.
  it("asks the validator tier for a verdict that always carries a reason", async () => {
    const inference = createMock<InferenceService>();

    inference.generateStructured.mockResolvedValue({
      output: { reason: "Fits", valid: true },
      usage: USAGE,
    });
    const { instance } = await buildTestingModule(CandidateReviewService, {
      mocks: [],
      providers: [
        PromptService,
        { provide: InferenceService, useValue: inference },
      ],
    });

    await instance.reviewCandidate({
      attempt: 1,
      document: "THE DOCUMENT",
      grammar: GRAMMAR,
      subject: { name: "Head", typeName: "Color" },
      text: "I am free",
    });

    const [tier, schema] = inference.generateStructured.mock.calls[0] ?? [];

    expect(tier).toBe("validator");
    expect(
      schema?.safeParse({ reason: "Too generic.", valid: false }).success,
    ).toBe(true);

    for (const answer of [
      { valid: true },
      { reason: null, valid: false },
      { reason: "", valid: false },
      { reason: "Fits.", valid: "yes" },
    ]) {
      expect(schema?.safeParse(answer).success).toBe(false);
    }
  });

  it("records a grammar rejection with its reason and fails the review", async () => {
    const inference = createMock<InferenceService>();

    inference.generateStructured
      .mockResolvedValueOnce({
        output: { reason: "Wrong mood", valid: false },
        usage: USAGE,
      })
      .mockResolvedValueOnce({
        output: { reason: "Fits", valid: true },
        usage: USAGE,
      });
    const { instance } = await buildTestingModule(CandidateReviewService, {
      mocks: [],
      providers: [
        PromptService,
        { provide: InferenceService, useValue: inference },
      ],
    });

    const review = await instance.reviewCandidate({
      attempt: 2,
      document: "THE DOCUMENT",
      grammar: GRAMMAR,
      subject: { name: "Head", typeName: "Color" },
      text: "I am free",
    });

    expect(review.review).toMatchObject({
      attempt: 2,
      grammar: { reason: "Wrong mood", valid: false },
      passed: false,
    });
    expect(review.failures).toStrictEqual([
      expect.stringContaining("'I am free': Wrong mood"),
    ]);
  });

  it("hands the caller's signal to both validators", async () => {
    const inference = createMock<InferenceService>();
    const controller = new AbortController();

    inference.generateStructured.mockResolvedValue({
      output: { reason: "Fits", valid: true },
      usage: USAGE,
    });
    const { instance } = await buildTestingModule(CandidateReviewService, {
      mocks: [],
      providers: [
        PromptService,
        { provide: InferenceService, useValue: inference },
      ],
    });

    await instance.reviewCandidate({
      attempt: 1,
      document: "THE DOCUMENT",
      grammar: GRAMMAR,
      signal: controller.signal,
      subject: { name: "Head", typeName: "Color" },
      text: "I am free",
    });

    expect(
      inference.generateStructured.mock.calls.map((call) => call[2].signal),
    ).toStrictEqual([controller.signal, controller.signal]);
  });

  it("names the grammar, the text and the reason of each rejection", async () => {
    expect.hasAssertions();

    const inference = createMock<InferenceService>();

    inference.generateStructured
      .mockResolvedValueOnce({
        output: { reason: "wrong tense", valid: false },
        usage: USAGE,
      })
      .mockResolvedValueOnce({
        output: { reason: "too generic", valid: false },
        usage: USAGE,
      });
    const { instance } = await buildTestingModule(CandidateReviewService, {
      mocks: [],
      providers: [
        PromptService,
        { provide: InferenceService, useValue: inference },
      ],
    });

    const review = await instance.reviewCandidate({
      attempt: 1,
      document: "THE DOCUMENT",
      grammar: { ...GRAMMAR, emoji: "⭐", name: "Present Indicative" },
      subject: { name: "Head", typeName: "Color" },
      text: "I am",
    });

    expect(review.failures).toStrictEqual([
      "[⭐ Present Indicative] 'I am': wrong tense",
      "[⭐ Present Indicative] 'I am': too generic",
    ]);
  });
});
