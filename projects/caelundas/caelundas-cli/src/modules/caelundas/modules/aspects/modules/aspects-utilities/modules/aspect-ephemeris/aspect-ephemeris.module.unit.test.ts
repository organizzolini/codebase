import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { AspectEphemerisModule } from "./aspect-ephemeris.module";
import { AspectEphemerisService } from "./aspect-ephemeris.service";

describe(AspectEphemerisModule, () => {
  it("provides its service", () => {
    expectModuleProvides(AspectEphemerisModule, AspectEphemerisService);
  });

  it("exports its service", () => {
    expectModuleExports(AspectEphemerisModule, AspectEphemerisService);
  });
});
