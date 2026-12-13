import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleImports,
} from "@codebase/testing/nestjs";

import { ModelModule } from "../model/model.module";

import { EmbedSensesModule } from "./embed-senses.module";
import { EmbedSensesService } from "./embed-senses.service";

describe(EmbedSensesModule, () => {
  it("imports the model module and exports the service", () => {
    expectModuleImports(EmbedSensesModule, ModelModule);
    expectModuleExports(EmbedSensesModule, EmbedSensesService);
  });
});
