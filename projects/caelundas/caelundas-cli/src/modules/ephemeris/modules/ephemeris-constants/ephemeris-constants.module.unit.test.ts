import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { EphemerisConstantsModule } from "./ephemeris-constants.module";
import { EphemerisConstantsService } from "./ephemeris-constants.service";

describe(EphemerisConstantsModule, () => {
  it("provides its service", () => {
    expectModuleProvides(EphemerisConstantsModule, EphemerisConstantsService);
  });

  it("exports its service", () => {
    expectModuleExports(EphemerisConstantsModule, EphemerisConstantsService);
  });
});
