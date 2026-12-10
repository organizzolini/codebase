import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleImports,
} from "@codebase/testing/nestjs";

import { ModelModule } from "../../../model/model.module";
import { SimilarSensesModule } from "../../similar-senses.module";

import { MatchMorphemesModule } from "./match-morphemes.module";
import { MatchMorphemesService } from "./match-morphemes.service";

describe(MatchMorphemesModule, () => {
  it("imports the model and similar senses modules and exports the service", () => {
    expectModuleImports(MatchMorphemesModule, ModelModule, SimilarSensesModule);
    expectModuleExports(MatchMorphemesModule, MatchMorphemesService);
  });
});
