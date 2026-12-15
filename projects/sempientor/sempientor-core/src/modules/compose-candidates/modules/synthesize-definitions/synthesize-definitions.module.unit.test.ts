import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleImports,
} from "@codebase/testing/nestjs";

import { ModelModule } from "../../../model/model.module";

import { SynthesizeDefinitionsModule } from "./synthesize-definitions.module";
import { SynthesizeDefinitionsService } from "./synthesize-definitions.service";

describe(SynthesizeDefinitionsModule, () => {
  it("imports its dependencies and exports the service", () => {
    expectModuleImports(SynthesizeDefinitionsModule, ModelModule);
    expectModuleExports(
      SynthesizeDefinitionsModule,
      SynthesizeDefinitionsService,
    );
  });
});
