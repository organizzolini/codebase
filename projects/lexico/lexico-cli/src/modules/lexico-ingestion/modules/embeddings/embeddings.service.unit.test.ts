import { describe, expect, it } from "vitest";

import { InferenceService } from "@codebase/inference";
import { DataSource } from "@codebase/lexico-db";
import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { EmbeddingsService } from "./embeddings.service";

describe(EmbeddingsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(EmbeddingsService, {
      mocks: [DataSource, InferenceService],
    });

    expect(instance).toBeInstanceOf(EmbeddingsService);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(EmbeddingsService, {
      mocks: [DataSource, InferenceService],
    });
  });
});
