import { beforeAll, describe, expect, it } from "vitest";
import { z } from "zod";

import { buildTestingModule } from "@codebase/testing/nestjs";

import {
  CapturedResponseNotTextError,
  DETERMINISTIC_EMBEDDING_DIMENSIONS,
  DETERMINISTIC_MODEL_OPTIONS,
  MissingCapturedResponseError,
} from "./deterministic-model.constants";
import { DeterministicModelService } from "./deterministic-model.service";

import type { DeterministicModelOptions } from "./deterministic-model.types";

/** A deterministic model replaying `options.responses`. */
async function build(
  options: DeterministicModelOptions,
): Promise<DeterministicModelService> {
  const { instance } = await buildTestingModule(DeterministicModelService, {
    providers: [{ provide: DETERMINISTIC_MODEL_OPTIONS, useValue: options }],
  });

  return instance;
}

describe(DeterministicModelService, () => {
  let service: DeterministicModelService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(
      DeterministicModelService,
    ));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(DeterministicModelService);

    expect(instance).toBeInstanceOf(DeterministicModelService);
  });

  describe("embed", () => {
    it("embeds to unit vectors of 4096 numbers by default", async () => {
      const model = await build({});
      const { output, usage } = await model.embed(["light", "dark"]);

      expect(output.model).toBe(model.embeddingModel);
      expect(output.vectors).toHaveLength(2);

      for (const vector of output.vectors) {
        expect(vector).toHaveLength(DETERMINISTIC_EMBEDDING_DIMENSIONS);
        expect(Math.hypot(...vector)).toBeCloseTo(1, 10);
      }

      expect(usage.totalTokens).toBe(0);
    });

    it("repeats for identical text and differs for different text", async () => {
      const model = await build({});
      const { output } = await model.embed(["light", "light", "dark"]);

      expect(output.vectors[0]).toStrictEqual(output.vectors[1]);
      expect(output.vectors[0]).not.toStrictEqual(output.vectors[2]);
    });

    it("honours the configured and per-call dimensions", async () => {
      const model = await build({ dimensions: 32 });
      const configured = await model.embed(["light"]);
      const requested = await model.embed(["light"], { dimensions: 8 });

      expect(configured.output.vectors[0]).toHaveLength(32);
      expect(requested.output.vectors[0]).toHaveLength(8);
    });
  });

  describe("generate", () => {
    it("replays the captured text", async () => {
      const model = await build({ responses: { hello: "world" } });

      const { output } = await model.generate("creative", "hello");

      expect(output).toBe("world");
    });

    it("refuses a captured response that is not text", async () => {
      const model = await build({ responses: { hello: { sense: "x" } } });

      await expect(model.generate("creative", "hello")).rejects.toThrow(
        CapturedResponseNotTextError,
      );
    });

    it("refuses a prompt nothing was captured for", async () => {
      const model = await build({});

      await expect(model.generate("creative", "hello")).rejects.toThrow(
        MissingCapturedResponseError,
      );
    });
  });

  describe("generateStructured", () => {
    const schema = z.object({ sense: z.string() });

    it("replays the captured structure", async () => {
      const model = await build({
        responses: { hello: { sense: "greeting" } },
      });
      const { output } = await model.generateStructured(
        "analytical",
        schema,
        "hello",
      );

      expect(output).toStrictEqual({ sense: "greeting" });
    });

    it("rejects a captured structure the schema refuses", async () => {
      const model = await build({ responses: { hello: { sense: 1 } } });

      await expect(
        model.generateStructured("analytical", schema, "hello"),
      ).rejects.toThrow(z.ZodError);
    });
  });

  describe("hashVector", () => {
    it("gives a unit-length vector of the requested size", () => {
      const vector = service.hashVector("light", 64);

      expect(vector).toHaveLength(64);
      expect(Math.hypot(...vector)).toBeCloseTo(1, 10);
    });

    it("repeats for the same text and differs for another", () => {
      expect(service.hashVector("light", 16)).toStrictEqual(
        service.hashVector("light", 16),
      );
      expect(service.hashVector("light", 16)).not.toStrictEqual(
        service.hashVector("dark", 16),
      );
    });

    it("is not a multiple of eight wide when asked for such a size", () => {
      expect(service.hashVector("light", 13)).toHaveLength(13);
    });
  });
});
