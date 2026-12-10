import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleImports,
} from "@codebase/testing/nestjs";

import { ModelModule } from "../../../../../model/model.module";
import { ScoreWordlikenessModule } from "../../../../../pronunciation-backfill/modules/score-wordlikeness/score-wordlikeness.module";
import { SimilarSensesModule } from "../../../../../similar-senses/similar-senses.module";

import { ComposeCandidatesFromMatchesModule } from "./compose-candidates-from-matches.module";
import { ComposeCandidatesFromMatchesService } from "./compose-candidates-from-matches.service";

describe(ComposeCandidatesFromMatchesModule, () => {
  it("imports the model, wordlikeness and similar senses modules and exports the service", () => {
    expectModuleImports(
      ComposeCandidatesFromMatchesModule,
      ModelModule,
      ScoreWordlikenessModule,
      SimilarSensesModule,
    );
    expectModuleExports(
      ComposeCandidatesFromMatchesModule,
      ComposeCandidatesFromMatchesService,
    );
  });
});
