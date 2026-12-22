import { createMock } from "@golevelup/ts-vitest";
import { ConfigService } from "@nestjs/config";
import { describe, expect, it } from "vitest";
import { z } from "zod";

import { InferenceService } from "@codebase/inference";
import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  OPENROUTER_EMBEDDING_VERSION,
  OPENROUTER_GENERATION_VERSION,
  STRUCTURED_REASONING_TOKENS,
} from "./model.constants";
import { ModelService } from "./model.service";

import type { InferenceResult } from "@codebase/inference";
import type { DeepMocked } from "@golevelup/ts-vitest";

const EMBEDDING_MODEL = "nvidia/nemotron-3.5-embed-8b:free";
const USAGE = { inputTokens: 1, outputTokens: 2, totalTokens: 3 };

/** A service over a stubbed inference service and an environment. */
async function build(environment: Record<string, string>): Promise<{
  inference: DeepMocked<InferenceService>;
  model: ModelService;
}> {
  const inference = createMock<InferenceService>();
  const { instance } = await buildTestingModule(ModelService, {
    providers: [
      { provide: InferenceService, useValue: inference },
      {
        provide: ConfigService,
        useValue: { get: (key: string) => environment[key] },
      },
    ],
  });

  return { inference, model: instance };
}

describe(ModelService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ModelService, {
      providers: [
        { provide: InferenceService, useValue: createMock<InferenceService>() },
        {
          provide: ConfigService,
          useValue: { get: () => EMBEDDING_MODEL },
        },
      ],
    });

    expect(instance).toBeInstanceOf(ModelService);
  });

  it("names the embedding model and implementation to record", async () => {
    const { model } = await build({
      OPENROUTER_EMBEDDING_MODEL: EMBEDDING_MODEL,
    });

    expect(model.embeddingModel).toBe(EMBEDDING_MODEL);
    expect(model.embeddingVersion).toBe(OPENROUTER_EMBEDDING_VERSION);
  });

  it("names the generating model and implementation to record", async () => {
    const { model } = await build({ OPENROUTER_MODEL: "vendor/chat-model" });

    expect(model.generationModel).toBe("vendor/chat-model");
    expect(model.generationVersion).toBe(OPENROUTER_GENERATION_VERSION);
  });

  it("refuses to name a generating model when none is configured", async () => {
    const { model } = await build({});

    expect(() => model.generationModel).toThrow(z.ZodError);
  });

  it("constructs without an embedding model, then refuses to use one", async () => {
    const { model } = await build({});

    expect(() => model.embeddingModel).toThrow(z.ZodError);
    await expect(model.embed(["light"])).rejects.toThrow(z.ZodError);
  });

  it("embeds through the inference service with its model", async () => {
    const { inference, model } = await build({
      OPENROUTER_EMBEDDING_MODEL: EMBEDDING_MODEL,
    });
    const result: InferenceResult<{ model: string; vectors: number[][] }> = {
      output: { model: `${EMBEDDING_MODEL}-1`, vectors: [[1]] },
      usage: USAGE,
    };

    inference.embed.mockResolvedValue(result);

    await expect(model.embed(["light"], { dimensions: 1 })).resolves.toBe(
      result,
    );
    expect(inference.embed).toHaveBeenCalledWith(EMBEDDING_MODEL, ["light"], {
      dimensions: 1,
    });
  });

  it("generates text and structures through the inference service", async () => {
    const { inference, model } = await build({
      OPENROUTER_EMBEDDING_MODEL: EMBEDDING_MODEL,
    });
    const schema = z.object({ sense: z.string() });

    inference.generate.mockResolvedValue({ output: "text", usage: USAGE });
    inference.generateStructured.mockResolvedValue({
      output: { sense: "greeting" },
      usage: USAGE,
    });

    const text = await model.generate("creative", "hi");
    const structure = await model.generateStructured(
      "analytical",
      schema,
      "hi",
    );

    expect(text.output).toBe("text");
    expect(inference.generate).toHaveBeenCalledWith("creative", "hi");
    expect(structure.output).toStrictEqual({ sense: "greeting" });
    expect(inference.generateStructured).toHaveBeenCalledWith(
      "analytical",
      schema,
      { input: "hi", reasoningTokens: STRUCTURED_REASONING_TOKENS },
    );
  });
});
