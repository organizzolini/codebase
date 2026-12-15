import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleImports,
} from "@codebase/testing/nestjs";

import { ScoreWordlikenessModule } from "../../../../../core/modules/pronunciation-backfill/modules/score-wordlikeness/score-wordlikeness.module";
import { EmbedSensesModule } from "../../../../../embed-senses/embed-senses.module";
import { ModelModule } from "../../../../../model/model.module";
import { BlockMeaningModule } from "../../../block-meaning/block-meaning.module";
import { SimilarSensesModule } from "../../../similar-senses/similar-senses.module";

import { ComposeCandidatesFromMatchesModule } from "./compose-candidates-from-matches.module";
import { ComposeCandidatesFromMatchesService } from "./compose-candidates-from-matches.service";
import { CompositionStepsModule } from "./modules/composition-steps/composition-steps.module";

describe(ComposeCandidatesFromMatchesModule, () => {
  it("imports its dependency modules and exports the service", () => {
    expectModuleImports(
      ComposeCandidatesFromMatchesModule,
      ModelModule,
      ScoreWordlikenessModule,
      SimilarSensesModule,
      EmbedSensesModule,
      CompositionStepsModule,
      BlockMeaningModule,
    );
    expectModuleExports(
      ComposeCandidatesFromMatchesModule,
      ComposeCandidatesFromMatchesService,
    );
  });
});
