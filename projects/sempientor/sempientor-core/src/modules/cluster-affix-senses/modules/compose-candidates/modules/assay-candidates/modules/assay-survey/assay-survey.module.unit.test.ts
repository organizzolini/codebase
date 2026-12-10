import { describe, it } from "vitest";

import { expectModuleExports } from "@codebase/testing/nestjs";

import { AssaySurveyModule } from "./assay-survey.module";
import { AssaySurveyService } from "./assay-survey.service";

describe(AssaySurveyModule, () => {
  it("exports the service", () => {
    expectModuleExports(AssaySurveyModule, AssaySurveyService);
  });
});
