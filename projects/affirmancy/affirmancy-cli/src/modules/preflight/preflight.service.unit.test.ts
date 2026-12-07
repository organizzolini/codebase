import { ConfigService } from "@nestjs/config";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { ResearchService } from "@codebase/affirmancy-core";
import { expectLoggerContext } from "@codebase/observability/testing";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { PreflightService } from "./preflight.service";

import type { DeepMocked } from "@golevelup/ts-vitest";

const moduleOptions = { mocks: [ConfigService, ResearchService] };

describe(PreflightService, () => {
  let configuration: DeepMocked<ConfigService>;
  let research: DeepMocked<ResearchService>;
  let service: PreflightService;

  beforeAll(async () => {
    const built = await buildTestingModule(PreflightService, moduleOptions);

    service = built.instance;
    configuration = built.mock(ConfigService);
    research = built.mock(ResearchService);
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PreflightService,
      moduleOptions,
    );

    expect(instance).toBeInstanceOf(PreflightService);
  });

  describe("requireInferenceSettings", () => {
    it("passes when the key and the model are set", () => {
      configuration.get.mockReturnValue("set");

      expect(() => {
        service.requireInferenceSettings();
      }).not.toThrow();
    });

    it("fails naming the missing key", () => {
      configuration.get.mockImplementation((name: string) =>
        name === "OPENROUTER_MODEL" ? "openai/gpt" : undefined,
      );

      expect(() => {
        service.requireInferenceSettings();
      }).toThrow(
        "OPENROUTER_API_KEY is not set. Set it in configuration/.env or the environment; the OpenRouter key and model come from infrastructure/terraform/openrouter.",
      );
    });

    it("fails naming every missing setting", () => {
      configuration.get.mockReturnValue(undefined);

      expect(() => {
        service.requireInferenceSettings();
      }).toThrow(/^OPENROUTER_API_KEY and OPENROUTER_MODEL are not set\./u);
    });
  });

  describe("requireSearxng", () => {
    it("lets the research service's own check fail, naming how to start SearxNG", async () => {
      expect.hasAssertions();

      research.requireSearxng.mockRejectedValue(
        new Error("Start it with: nx run infrastructure:searxng:up"),
      );

      await expect(service.requireSearxng()).rejects.toThrow(
        "nx run infrastructure:searxng:up",
      );
    });

    it("passes when SearxNG answers", async () => {
      expect.hasAssertions();

      research.requireSearxng.mockResolvedValue(undefined);

      await expect(service.requireSearxng()).resolves.toBeUndefined();
    });
  });

  it("sets logger context", async () => {
    expect.hasAssertions();

    await expectLoggerContext(PreflightService, moduleOptions);
  });
});
