import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { CompoundPhaseModule } from "./compound-phase.module";
import { CompoundPhaseService } from "./compound-phase.service";

describe(CompoundPhaseModule, () => {
  it("provides its service", () => {
    expectModuleProvides(CompoundPhaseModule, CompoundPhaseService);
  });

  it("exports its service", () => {
    expectModuleExports(CompoundPhaseModule, CompoundPhaseService);
  });
});
