import { createMock } from "@golevelup/ts-vitest";
import { describe, expect, it } from "vitest";

import {
  getRepositoryToken,
  Grammar,
  GrammarExample,
} from "@codebase/affirmancy-db";
import { InferenceService } from "@codebase/inference";
import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { PromptService } from "../prompt/prompt.service";
import { ResearchGraphService } from "../research-graph/research-graph.service";

import { AffirmationGraphService } from "./affirmation-graph.service";
import { GrammarBranchService } from "./modules/grammar-branch/grammar-branch.service";

const moduleOptions = {
  mocks: [
    GrammarBranchService,
    InferenceService,
    PromptService,
    ResearchGraphService,
  ],
  providers: [
    { provide: getRepositoryToken(Grammar), useValue: createMock() },
    { provide: getRepositoryToken(GrammarExample), useValue: createMock() },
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
        mocks: [GrammarBranchService, InferenceService, ResearchGraphService],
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
      document: "",
      documentAnalysis: "THE BRIEF",
      facets: [],
      grammarFacets: [],
      grammars: [grammar, { ...grammar, id: "two" }],
      modelCalls: [],
      outcomes: [],
      query: "",
      reviews: [],
      sourceAnalysis: "",
      sources: "",
      storedAffirmations: [],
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

  it("sets logger context", async () => {
    expect.hasAssertions();

    await expectLoggerContext(AffirmationGraphService, moduleOptions);
  });
});
