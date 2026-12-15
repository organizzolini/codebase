import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleImports,
} from "@codebase/testing/nestjs";

import { BlockMeaningModule } from "../block-meaning/block-meaning.module";

import { AssaySurveyModule } from "./assay-survey.module";
import { AssaySurveyService } from "./assay-survey.service";
import { AssayCandidatesModule } from "./modules/assay-candidates/assay-candidates.module";
import { AttestCandidatesModule } from "./modules/attest-candidates/attest-candidates.module";

describe(AssaySurveyModule, () => {
  it("imports its dependencies and exports the service", () => {
    expectModuleImports(
      AssaySurveyModule,
      AssayCandidatesModule,
      AttestCandidatesModule,
      BlockMeaningModule,
    );
    expectModuleExports(AssaySurveyModule, AssaySurveyService);
  });
});
