import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { EphemerisHorizonModule } from "./ephemeris-horizon.module";
import { EphemerisHorizonService } from "./ephemeris-horizon.service";

describe(EphemerisHorizonModule, () => {
  it("provides its service", () => {
    expectModuleProvides(EphemerisHorizonModule, EphemerisHorizonService);
  });

  it("exports its service", () => {
    expectModuleExports(EphemerisHorizonModule, EphemerisHorizonService);
  });
});
