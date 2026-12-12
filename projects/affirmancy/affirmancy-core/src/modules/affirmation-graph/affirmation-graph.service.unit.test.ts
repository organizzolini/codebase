import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import {
  GenerationService,
  getRepositoryToken,
  Grammar,
  GrammarExample,
} from "@codebase/affirmancy-db";
import { InferenceService } from "@codebase/inference";
import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { PromptService } from "../prompt/prompt.service";
import { ResearchGraphService } from "../research-graph/research-graph.service";

import { AFFIRMATION_RETRY_DELAY } from "./affirmation-graph.constants";
import { AffirmationGraphService } from "./affirmation-graph.service";
import { CandidateReviewService } from "./modules/candidate-review/candidate-review.service";

const moduleOptions = {
  mocks: [
    CandidateReviewService,
    GenerationService,
    InferenceService,
    PromptService,
    ResearchGraphService,
  ],
  providers: [
    { provide: getRepositoryToken(Grammar), useValue: createMock() },
    { provide: getRepositoryToken(GrammarExample), useValue: createMock() },
    {
      provide: AFFIRMATION_RETRY_DELAY,
      useValue: async (): Promise<void> => {},
    },
  ],
};

describe(AffirmationGraphService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      AffirmationGraphService,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(AffirmationGraphService);
  });

  it("planFacets records the model call and returns grammarFacets with one entry per grammar", async () => {
    expect.hasAssertions();

    const { instance, mock } = await buildTestingModule(
      AffirmationGraphService,
      {
        ...moduleOptions,
        mocks: [
          CandidateReviewService,
          GenerationService,
          InferenceService,
          ResearchGraphService,
        ],
        providers: [...moduleOptions.providers, PromptService],
      },
    );
    const facets = Array.from({ length: 5 }, (_, index) => ({
      imagery: `imagery ${index}`,
      lesson: `lesson ${index}`,
      name: `facet ${index}`,
    }));
    const usage = { inputTokens: 300, outputTokens: 80, totalTokens: 380 };
    const grammar = {
      emoji: "1",
      examples: [],
      id: "one",
      name: "One",
      note: "first",
    };

    mock(InferenceService).generateStructured.mockResolvedValueOnce({
      output: { facets },
      usage,
    });

    const update = await instance.planFacets({
      attempt: 0,
      attemptPassed: false,
      candidates: [],
      document: "",
      documentAnalysis: "THE BRIEF",
      facets: [],
      grammarFacets: [],
      grammarIndex: 0,
      grammars: [grammar, { ...grammar, id: "two" }],
      keptTexts: [],
      modelCalls: [],
      outcomes: [],
      query: "",
      rejectedCount: 0,
      reviews: [],
      sourceAnalysis: "",
      sources: "",
      subject: { name: "Head", typeName: "Color" },
      subjectId: "subject-1",
      subjectType: "color",
      threadId: "thread-1",
      tokenUsage: { inputTokens: 0, outputTokens: 0, totalTokens: 0 },
      validationFailures: [],
    });

    expect(update.facets).toStrictEqual(facets);
    expect(update.grammarFacets).toHaveLength(2);
    expect(update.modelCalls).toStrictEqual([
      expect.objectContaining({ stage: "plan_facets", tier: "analytical" }),
    ]);
    expect(update.tokenUsage).toStrictEqual(usage);
  });

  it("generateAffirmations passes the current grammar's facets to the prompt", async () => {
    expect.hasAssertions();

    const { instance, mock } = await buildTestingModule(
      AffirmationGraphService,
      moduleOptions,
    );
    const firstFacets = [{ imagery: "first", lesson: "first", name: "first" }];
    const secondFacets = [
      { imagery: "second", lesson: "second", name: "second" },
    ];
    const grammar = {
      emoji: "1",
      examples: [],
      id: "one",
      name: "One",
      note: "first",
    };
    const usage = { inputTokens: 1, outputTokens: 1, totalTokens: 2 };

    mock(InferenceService).generateStructured.mockResolvedValueOnce({
      output: { affirmations: [] },
      usage,
    });

    await instance.generateAffirmations({
      attempt: 0,
      attemptPassed: false,
      candidates: [],
      document: "",
      documentAnalysis: "THE BRIEF",
      facets: [],
      grammarFacets: [firstFacets, secondFacets],
      grammarIndex: 1,
      grammars: [grammar, { ...grammar, id: "two" }],
      keptTexts: [],
      modelCalls: [],
      outcomes: [],
      query: "",
      rejectedCount: 0,
      reviews: [],
      sourceAnalysis: "",
      sources: "",
      subject: { name: "Head", typeName: "Color" },
      subjectId: "subject-1",
      subjectType: "color",
      threadId: "thread-1",
      tokenUsage: { inputTokens: 0, outputTokens: 0, totalTokens: 0 },
      validationFailures: [],
    });

    expect(
      mock(PromptService).affirmationsGenerateAffirmations,
    ).toHaveBeenCalledWith(expect.objectContaining({ facets: secondFacets }));
  });

  it("sets logger context", async () => {
    expect.hasAssertions();

    await expectLoggerContext(AffirmationGraphService, moduleOptions);
  });
});
