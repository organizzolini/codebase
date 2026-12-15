import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { RunModule } from "./run.module";
import { RunService } from "./run.service";

describe(RunModule, () => {
  it("exports and provides the run service", () => {
    expectModuleExports(RunModule, RunService);
    expectModuleProvides(RunModule, RunService);
  });
});
