import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleImports,
} from "@codebase/testing/nestjs";

import { ModelModule } from "../../../../../model/model.module";
import { BlockMeaningModule } from "../../../block-meaning/block-meaning.module";
import { SynthesizeDefinitionsModule } from "../../../synthesize-definitions/synthesize-definitions.module";

import { RankCandidatesModule } from "./rank-candidates.module";
import { RankCandidatesService } from "./rank-candidates.service";

describe(RankCandidatesModule, () => {
  it("imports the model, synthesizer and block meaning modules and exports the service", () => {
    expectModuleImports(
      RankCandidatesModule,
      ModelModule,
      SynthesizeDefinitionsModule,
      BlockMeaningModule,
    );
    expectModuleExports(RankCandidatesModule, RankCandidatesService);
  });
});
