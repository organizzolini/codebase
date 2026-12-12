import { describe, it } from "vitest";

import { InferenceModule } from "@codebase/inference";
import {
  expectModuleExports,
  expectModuleImports,
} from "@codebase/testing/nestjs";

import { MODEL } from "./model.constants";
import { ModelModule } from "./model.module";
import { ModelService } from "./model.service";

describe(ModelModule, () => {
  it("imports inference and exports the contract token", () => {
    expectModuleImports(ModelModule, InferenceModule);
    expectModuleExports(ModelModule, MODEL);
    expectModuleExports(ModelModule, ModelService);
  });
});
