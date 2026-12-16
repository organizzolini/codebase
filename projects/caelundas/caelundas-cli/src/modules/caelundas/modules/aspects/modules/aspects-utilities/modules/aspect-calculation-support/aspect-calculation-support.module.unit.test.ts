import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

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
});
