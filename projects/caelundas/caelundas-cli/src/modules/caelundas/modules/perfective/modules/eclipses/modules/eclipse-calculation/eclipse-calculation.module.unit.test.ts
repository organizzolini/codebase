import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { EclipseCalculationModule } from "./eclipse-calculation.module";
import { EclipseCalculationService } from "./eclipse-calculation.service";

describe(EclipseCalculationModule, () => {
  it("provides its service", () => {
    expectModuleProvides(EclipseCalculationModule, EclipseCalculationService);
  });

  it("exports its service", () => {
    expectModuleExports(EclipseCalculationModule, EclipseCalculationService);
  });
});
