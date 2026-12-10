import { describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ScoreWordlikenessService } from "../../score-wordlikeness.service";

import { SurveyPhonotacticService } from "./survey-phonotactic.service";

describe(SurveyPhonotacticService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SurveyPhonotacticService, {
      mocks: [DataSource, ScoreWordlikenessService],
    });

    expect(instance).toBeInstanceOf(SurveyPhonotacticService);
  });
});
