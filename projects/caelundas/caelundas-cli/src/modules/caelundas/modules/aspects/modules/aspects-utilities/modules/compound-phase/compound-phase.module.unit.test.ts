import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleImports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { EphemerisModule } from "../../../../../../../ephemeris/ephemeris.module";

import { CompoundPhaseModule } from "./compound-phase.module";
import { CompoundPhaseService } from "./compound-phase.service";

describe(CompoundPhaseModule, () => {
  it("provides its service", () => {
    expectModuleProvides(CompoundPhaseModule, CompoundPhaseService);
  });

  it("exports its service", () => {
    expectModuleExports(CompoundPhaseModule, CompoundPhaseService);
  });

  it("imports the ephemeris its service reads optionally", () => {
    expectModuleImports(CompoundPhaseModule, EphemerisModule);
  });
});
