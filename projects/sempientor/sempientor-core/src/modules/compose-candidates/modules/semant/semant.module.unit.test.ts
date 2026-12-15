import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleImports,
} from "@codebase/testing/nestjs";

import { SynthesizeDefinitionsModule } from "../synthesize-definitions/synthesize-definitions.module";

import { MorphemizeWordModule } from "./modules/morphemize-word/morphemize-word.module";
import { SemantModule } from "./semant.module";
import { SemantService } from "./semant.service";

describe(SemantModule, () => {
  it("imports its dependencies and exports the service", () => {
    expectModuleImports(
      SemantModule,
      MorphemizeWordModule,
      SynthesizeDefinitionsModule,
    );
    expectModuleExports(SemantModule, SemantService);
  });
});
