import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleImports,
} from "@codebase/testing/nestjs";

import { ReduceDomainModule } from "./modules/reduce-domain/reduce-domain.module";
import { SurveySemanticModule } from "./survey-semantic.module";
import { SurveySemanticService } from "./survey-semantic.service";

describe(SurveySemanticModule, () => {
  it("imports the reduce domain module and exports the service", () => {
    expectModuleImports(SurveySemanticModule, ReduceDomainModule);
    expectModuleExports(SurveySemanticModule, SurveySemanticService);
  });
});
