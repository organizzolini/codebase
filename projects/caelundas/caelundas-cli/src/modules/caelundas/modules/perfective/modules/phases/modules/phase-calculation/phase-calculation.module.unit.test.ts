import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { PhaseCalculationModule } from "./phase-calculation.module";
import { PhaseCalculationService } from "./phase-calculation.service";

describe(PhaseCalculationModule, () => {
  it("provides its service", () => {
    expectModuleProvides(PhaseCalculationModule, PhaseCalculationService);
  });

  it("exports its service", () => {
    expectModuleExports(PhaseCalculationModule, PhaseCalculationService);
  });
});
