import { describe, expect, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { ExecutionModule } from "./execution.module";
import { ExecutionService } from "./execution.service";

describe(ExecutionModule, () => {
  it("provides and exports the execution service", () => {
    expect.hasAssertions();

    expectModuleProvides(ExecutionModule, ExecutionService);
    expectModuleExports(ExecutionModule, ExecutionService);
  });
});
