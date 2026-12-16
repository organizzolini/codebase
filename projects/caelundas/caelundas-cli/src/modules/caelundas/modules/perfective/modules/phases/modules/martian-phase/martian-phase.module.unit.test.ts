import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { MartianPhaseModule } from "./martian-phase.module";
import { MartianPhaseService } from "./martian-phase.service";

describe(MartianPhaseModule, () => {
  it("provides its service", () => {
    expectModuleProvides(MartianPhaseModule, MartianPhaseService);
  });

  it("exports its service", () => {
    expectModuleExports(MartianPhaseModule, MartianPhaseService);
  });
});
