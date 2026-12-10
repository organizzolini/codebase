import { describe, expect, it } from "vitest";

import { DataSource } from "@codebase/sempientor-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { ReduceDomainService } from "../../reduce-domain.service";

import { SurveySemanticService } from "./survey-semantic.service";

describe(SurveySemanticService, () => {
  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SurveySemanticService, {
      mocks: [DataSource, ReduceDomainService],
    });

    expect(instance).toBeInstanceOf(SurveySemanticService);
  });
});
