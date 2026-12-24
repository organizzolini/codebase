import { ConfigService } from "@nestjs/config";
import { describe, expect, it } from "vitest";

import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { EmbeddingsCommand } from "./embeddings.command";
import { EmbeddingsService } from "./embeddings.service";

describe(EmbeddingsCommand, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(EmbeddingsCommand, {
      mocks: [ConfigService, EmbeddingsService],
    });

    expect(instance).toBeInstanceOf(EmbeddingsCommand);
  });

  it("sets logger context", async () => {
    await expectLoggerContext(EmbeddingsCommand, {
      mocks: [ConfigService, EmbeddingsService],
    });
  });
});
