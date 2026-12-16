import { describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { MorphemizeWordService } from "./morphemize-word.service";

describe(MorphemizeWordService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(MorphemizeWordService, {
      mocks: [DataSource],
    });

    expect(instance).toBeInstanceOf(MorphemizeWordService);
  });
});
