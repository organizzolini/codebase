import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleImports,
} from "@codebase/testing/nestjs";

import { EmbedSensesModule } from "../../../embed-senses/embed-senses.module";
import { ModelModule } from "../../../model/model.module";

import { SimilarSensesModule } from "./similar-senses.module";
import { SimilarSensesService } from "./similar-senses.service";

describe(SimilarSensesModule, () => {
  it("imports the model module and exports the service", () => {
    expectModuleImports(SimilarSensesModule, ModelModule, EmbedSensesModule);
    expectModuleExports(SimilarSensesModule, SimilarSensesService);
  });
});
