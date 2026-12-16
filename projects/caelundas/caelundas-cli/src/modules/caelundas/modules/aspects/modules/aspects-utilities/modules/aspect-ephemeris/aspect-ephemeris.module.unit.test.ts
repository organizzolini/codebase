import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleImports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { EphemerisModule } from "../../../../../../../ephemeris/ephemeris.module";

import { AspectEphemerisModule } from "./aspect-ephemeris.module";
import { AspectEphemerisService } from "./aspect-ephemeris.service";

describe(AspectEphemerisModule, () => {
  it("provides its service", () => {
    expectModuleProvides(AspectEphemerisModule, AspectEphemerisService);
  });

  it("exports its service", () => {
    expectModuleExports(AspectEphemerisModule, AspectEphemerisService);
  });

  it("imports the ephemeris its service reads optionally", () => {
    expectModuleImports(AspectEphemerisModule, EphemerisModule);
  });
});
