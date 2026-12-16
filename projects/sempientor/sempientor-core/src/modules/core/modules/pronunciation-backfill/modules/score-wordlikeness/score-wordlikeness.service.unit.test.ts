import { describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import {
  buildTestingModule,
  expectModuleExports,
} from "@codebase/testing/nestjs";

import { ScoreWordlikenessModule } from "./score-wordlikeness.module";
import { ScoreWordlikenessService } from "./score-wordlikeness.service";

describe(ScoreWordlikenessService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(ScoreWordlikenessService, {
      mocks: [DataSource],
    });

    expect(instance).toBeInstanceOf(ScoreWordlikenessService);
  });

  describe(ScoreWordlikenessModule, () => {
    it("exports the service", () => {
      expectModuleExports(ScoreWordlikenessModule, ScoreWordlikenessService);
    });
  });
});
