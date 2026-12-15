import { describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ModelVerdictsService } from "./model-verdicts.service";

describe(ModelVerdictsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ModelVerdictsService, {
      mocks: [DataSource],
    });

    expect(instance).toBeInstanceOf(ModelVerdictsService);
  });
});
