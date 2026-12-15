import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleImports,
} from "@codebase/testing/nestjs";

import { ScoreWordlikenessModule } from "../score-wordlikeness/score-wordlikeness.module";

import { SurveyPhonotacticModule } from "./survey-phonotactic.module";
import { SurveyPhonotacticService } from "./survey-phonotactic.service";

describe(SurveyPhonotacticModule, () => {
  it("imports its dependencies and exports the service", () => {
    expectModuleImports(SurveyPhonotacticModule, ScoreWordlikenessModule);
    expectModuleExports(SurveyPhonotacticModule, SurveyPhonotacticService);
  });
});
