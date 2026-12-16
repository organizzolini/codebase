import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { MercurianPhaseModule } from "./mercurian-phase.module";
import { MercurianPhaseService } from "./mercurian-phase.service";

describe(MercurianPhaseModule, () => {
  it("provides its service", () => {
    expectModuleProvides(MercurianPhaseModule, MercurianPhaseService);
  });

  it("exports its service", () => {
    expectModuleExports(MercurianPhaseModule, MercurianPhaseService);
  });
});
