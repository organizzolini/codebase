import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleImports,
} from "@codebase/testing/nestjs";

import { BlockMeaningModule } from "../../../../../block-meaning/block-meaning.module";

import { CompositionStepsModule } from "./composition-steps.module";
import { CompositionStepsService } from "./composition-steps.service";

describe(CompositionStepsModule, () => {
  it("imports its dependencies and exports the service", () => {
    expectModuleImports(CompositionStepsModule, BlockMeaningModule);
    expectModuleExports(CompositionStepsModule, CompositionStepsService);
  });
});
