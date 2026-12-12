import { describe, it } from "vitest";

import { expectModuleExports } from "@codebase/testing/nestjs";

import { SurveyPhonotacticModule } from "./survey-phonotactic.module";
import { SurveyPhonotacticService } from "./survey-phonotactic.service";

describe(SurveyPhonotacticModule, () => {
  it("exports the service", () => {
    expectModuleExports(SurveyPhonotacticModule, SurveyPhonotacticService);
  });
});
