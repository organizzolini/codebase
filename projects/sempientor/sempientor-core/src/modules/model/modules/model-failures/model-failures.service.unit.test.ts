import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ModelFailuresService } from "./model-failures.service";

describe(ModelFailuresService, () => {
  let service: ModelFailuresService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(ModelFailuresService));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ModelFailuresService);

    expect(instance).toBeInstanceOf(ModelFailuresService);
  });

  describe("isConfigurationFailure", () => {
    it("is true for a missing OpenRouter variable", () => {
      expect(
        service.isConfigurationFailure(
          new TypeError('Configuration key "OPENROUTER_MODEL" does not exist'),
        ),
      ).toBe(true);
    });

    it("is false for any other failure", () => {
      expect(service.isConfigurationFailure(new Error("timeout"))).toBe(false);
      expect(
        service.isConfigurationFailure(
          new Error('Configuration key "OTHER" is missing'),
        ),
      ).toBe(false);
      expect(service.isConfigurationFailure("OPENROUTER_API_KEY")).toBe(false);
    });
  });
});
