import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleImports,
} from "@codebase/testing/nestjs";

import { ModelModule } from "../model/model.module";

import { InduceDefinitionsModule } from "./induce-definitions.module";
import { InduceDefinitionsService } from "./induce-definitions.service";

describe(InduceDefinitionsModule, () => {
  it("imports the model module and exports the service", () => {
    expectModuleImports(InduceDefinitionsModule, ModelModule);
    expectModuleExports(InduceDefinitionsModule, InduceDefinitionsService);
  });
});
