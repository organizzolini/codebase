import { describe, it } from "vitest";

import { expectModuleExports } from "@codebase/testing/nestjs";

import { SemantModule } from "./semant.module";
import { SemantService } from "./semant.service";

describe(SemantModule, () => {
  it("exports the service", () => {
    expectModuleExports(SemantModule, SemantService);
  });
});
