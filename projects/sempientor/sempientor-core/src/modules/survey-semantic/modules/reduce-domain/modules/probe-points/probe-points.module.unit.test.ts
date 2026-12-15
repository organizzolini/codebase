import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleImports,
} from "@codebase/testing/nestjs";

import { SimilarSensesModule } from "../../../../../compose-candidates/modules/similar-senses/similar-senses.module";
import { ModelModule } from "../../../../../model/model.module";

import { ProbePointsModule } from "./probe-points.module";
import { ProbePointsService } from "./probe-points.service";

describe(ProbePointsModule, () => {
  it("imports the model and similar senses modules and exports the service", () => {
    expectModuleImports(ProbePointsModule, ModelModule, SimilarSensesModule);
    expectModuleExports(ProbePointsModule, ProbePointsService);
  });
});
