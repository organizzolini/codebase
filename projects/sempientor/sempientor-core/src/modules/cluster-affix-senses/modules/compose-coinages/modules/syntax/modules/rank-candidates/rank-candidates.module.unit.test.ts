import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleImports,
} from "@codebase/testing/nestjs";

import { ModelModule } from "../../../../../../../model/model.module";

import { RankCandidatesModule } from "./rank-candidates.module";
import { RankCandidatesService } from "./rank-candidates.service";

describe(RankCandidatesModule, () => {
  it("imports the model module and exports the service", () => {
    expectModuleImports(RankCandidatesModule, ModelModule);
    expectModuleExports(RankCandidatesModule, RankCandidatesService);
  });
});
