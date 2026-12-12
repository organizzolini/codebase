import { describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ScoreWordlikenessService } from "./score-wordlikeness.service";

describe(ScoreWordlikenessService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ScoreWordlikenessService, {
      mocks: [DataSource],
    });

    expect(instance).toBeInstanceOf(ScoreWordlikenessService);
  });
});
