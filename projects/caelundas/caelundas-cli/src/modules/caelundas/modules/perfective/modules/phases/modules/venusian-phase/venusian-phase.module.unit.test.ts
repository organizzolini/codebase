import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { VenusianPhaseModule } from "./venusian-phase.module";
import { VenusianPhaseService } from "./venusian-phase.service";

describe(VenusianPhaseModule, () => {
  it("provides its service", () => {
    expectModuleProvides(VenusianPhaseModule, VenusianPhaseService);
  });

  it("exports its service", () => {
    expectModuleExports(VenusianPhaseModule, VenusianPhaseService);
  });
});
