import { describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ScoreCoinagesService } from "./score-coinages.service";

describe(ScoreCoinagesService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ScoreCoinagesService, {
      mocks: [DataSource],
    });

    expect(instance).toBeInstanceOf(ScoreCoinagesService);
  });
});
