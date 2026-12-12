import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleImports,
} from "@codebase/testing/nestjs";

import { ModelModule } from "../model/model.module";

import { SimilarSensesModule } from "./similar-senses.module";
import { SimilarSensesService } from "./similar-senses.service";

describe(SimilarSensesModule, () => {
  it("imports the model module and exports the service", () => {
    expectModuleImports(SimilarSensesModule, ModelModule);
    expectModuleExports(SimilarSensesModule, SimilarSensesService);
  });
});
