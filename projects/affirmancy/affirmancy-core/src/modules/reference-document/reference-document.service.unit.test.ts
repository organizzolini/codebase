import { describe, expect, it } from "vitest";

import { InferenceService } from "@codebase/inference";
import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { PromptService } from "../prompt/prompt.service";
import { ResearchGraphService } from "../research-graph/research-graph.service";

import { ReferenceDocumentService } from "./reference-document.service";

const moduleOptions = {
  mocks: [InferenceService, PromptService, ResearchGraphService],
};

describe(ReferenceDocumentService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      ReferenceDocumentService,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(ReferenceDocumentService);
  });

  it("sets logger context", async () => {
    expect.hasAssertions();

    await expectLoggerContext(ReferenceDocumentService, moduleOptions);
  });
});
