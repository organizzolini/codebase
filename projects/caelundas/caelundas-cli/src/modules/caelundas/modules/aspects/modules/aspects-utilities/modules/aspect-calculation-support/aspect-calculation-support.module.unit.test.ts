import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleImports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { EphemerisModule } from "../../../../../../../ephemeris/ephemeris.module";

import { AspectCalculationSupportModule } from "./aspect-calculation-support.module";
import { AspectCalculationSupportService } from "./aspect-calculation-support.service";

describe(AspectCalculationSupportModule, () => {
  it("provides its service", () => {
    expectModuleProvides(
      AspectCalculationSupportModule,
      AspectCalculationSupportService,
    );
  });

  it("exports its service", () => {
    expectModuleExports(
      AspectCalculationSupportModule,
      AspectCalculationSupportService,
    );
  });

  it("imports the ephemeris its service reads optionally", () => {
    expectModuleImports(AspectCalculationSupportModule, EphemerisModule);
  });
});
