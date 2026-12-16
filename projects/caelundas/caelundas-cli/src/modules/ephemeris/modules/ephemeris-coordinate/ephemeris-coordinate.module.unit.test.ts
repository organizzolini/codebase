import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { EphemerisCoordinateModule } from "./ephemeris-coordinate.module";
import { EphemerisCoordinateService } from "./ephemeris-coordinate.service";

describe(EphemerisCoordinateModule, () => {
  it("provides its service", () => {
    expectModuleProvides(EphemerisCoordinateModule, EphemerisCoordinateService);
  });

  it("exports its service", () => {
    expectModuleExports(EphemerisCoordinateModule, EphemerisCoordinateService);
  });
});
