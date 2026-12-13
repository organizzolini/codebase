import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleImports,
} from "@codebase/testing/nestjs";

import { ModelModule } from "../model/model.module";

import { RetrievalQualityModule } from "./retrieval-quality.module";
import { RetrievalQualityService } from "./retrieval-quality.service";

describe(RetrievalQualityModule, () => {
  it("imports the model module and exports the service", () => {
    expectModuleImports(RetrievalQualityModule, ModelModule);
    expectModuleExports(RetrievalQualityModule, RetrievalQualityService);
  });
});
