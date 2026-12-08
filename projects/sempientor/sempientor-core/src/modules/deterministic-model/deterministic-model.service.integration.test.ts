import { Inject, Injectable } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import { describe, expect, it } from "vitest";

import { MODEL } from "../model/model.constants";

import { DeterministicModelModule } from "./deterministic-model.module";
import { DeterministicModelService } from "./deterministic-model.service";

import type { Model } from "../model/model.types";

/** A consumer that depends on the contract alone. */
@Injectable()
class Consumer {
  constructor(@Inject(MODEL) readonly model: Model) {}
}

describe(DeterministicModelService, () => {
  it("resolves for a consumer of the contract bound through Nest DI", async () => {
    const module = await Test.createTestingModule({
      imports: [
        DeterministicModelModule.register({ dimensions: 16, responses: {} }),
      ],
      providers: [Consumer],
    }).compile();
    const { model } = module.get(Consumer);
    const { output } = await model.embed(["light"]);

    expect(model).toBeInstanceOf(DeterministicModelService);
    expect(model.embeddingVersion).toBe("deterministic-v1");
    expect(model.generationModel).toBe("deterministic/replay");
    expect(model.generationVersion).toBe("deterministic-v1");
    expect(output.vectors[0]).toHaveLength(16);
  });
});
