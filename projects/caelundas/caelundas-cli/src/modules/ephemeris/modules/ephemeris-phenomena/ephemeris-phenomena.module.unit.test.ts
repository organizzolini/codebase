import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { EphemerisPhenomenaModule } from "./ephemeris-phenomena.module";
import { EphemerisPhenomenaService } from "./ephemeris-phenomena.service";

describe(EphemerisPhenomenaModule, () => {
  it("provides its service", () => {
    expectModuleProvides(EphemerisPhenomenaModule, EphemerisPhenomenaService);
  });

  it("exports its service", () => {
    expectModuleExports(EphemerisPhenomenaModule, EphemerisPhenomenaService);
  });
});
