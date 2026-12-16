import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { EphemerisTimeModule } from "./ephemeris-time.module";
import { EphemerisTimeService } from "./ephemeris-time.service";

describe(EphemerisTimeModule, () => {
  it("provides its service", () => {
    expectModuleProvides(EphemerisTimeModule, EphemerisTimeService);
  });

  it("exports its service", () => {
    expectModuleExports(EphemerisTimeModule, EphemerisTimeService);
  });
});
