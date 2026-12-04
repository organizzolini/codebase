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

const moduleOptions = {
  mocks: [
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

  it("sets logger context", async () => {
    expect.hasAssertions();

    await expectLoggerContext(AffirmationGraphService, moduleOptions);
  });
});
