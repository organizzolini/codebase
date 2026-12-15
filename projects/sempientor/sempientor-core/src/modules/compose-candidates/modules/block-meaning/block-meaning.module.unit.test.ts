import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleImports,
} from "@codebase/testing/nestjs";

import { EmbedSensesModule } from "../../../embed-senses/embed-senses.module";
import { ModelModule } from "../../../model/model.module";
import { SimilarSensesModule } from "../similar-senses/similar-senses.module";

import { BlockMeaningModule } from "./block-meaning.module";
import { BlockMeaningService } from "./block-meaning.service";
import { ModelVerdictsModule } from "./modules/model-verdicts/model-verdicts.module";

describe(BlockMeaningModule, () => {
  it("imports its dependencies and exports the service", () => {
    expectModuleImports(
      BlockMeaningModule,
      ModelModule,
      ModelVerdictsModule,
      SimilarSensesModule,
      EmbedSensesModule,
    );
    expectModuleExports(BlockMeaningModule, BlockMeaningService);
  });
});
