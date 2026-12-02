import { createMock } from "@golevelup/ts-vitest";
import { DataSource } from "typeorm";
import { describe, expect, it } from "vitest";

import { GenerationService } from "@codebase/affirmancy-db";
import { InferenceService } from "@codebase/inference";
import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { PromptService } from "../prompt/prompt.service";
import { ResearchGraphService } from "../research-graph/research-graph.service";
import { ResearchService } from "../research/research.service";

import { ReferenceDocumentService } from "./reference-document.service";

const moduleOptions = {
  mocks: [
    GenerationService,
    InferenceService,
    PromptService,
    ResearchGraphService,
    ResearchService,
  ],
  providers: [{ provide: DataSource, useValue: createMock<DataSource>() }],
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
