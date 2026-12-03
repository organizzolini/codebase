import { describe, expect, it } from "vitest";

import { InferenceService } from "@codebase/inference";
import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { PromptService } from "../prompt/prompt.service";
import { ResearchGraphService } from "../research-graph/research-graph.service";

import { SemanticGraphService } from "./semantic-graph.service";

const moduleOptions = {
  mocks: [InferenceService, PromptService, ResearchGraphService],
};

describe(SemanticGraphService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      SemanticGraphService,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(SemanticGraphService);
  });

  it("sets logger context", async () => {
    expect.hasAssertions();

    await expectLoggerContext(SemanticGraphService, moduleOptions);
  });
});
