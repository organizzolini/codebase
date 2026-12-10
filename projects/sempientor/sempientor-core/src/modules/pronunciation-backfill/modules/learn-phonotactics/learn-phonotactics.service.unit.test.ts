import { describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { LearnPhonotacticsService } from "./learn-phonotactics.service";

describe(LearnPhonotacticsService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(LearnPhonotacticsService, {
      mocks: [DataSource],
    });

    expect(instance).toBeInstanceOf(LearnPhonotacticsService);
  });
});
