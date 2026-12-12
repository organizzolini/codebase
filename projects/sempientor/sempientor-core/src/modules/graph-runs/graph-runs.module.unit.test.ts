import { describe, it } from "vitest";

import { expectModuleExports } from "@codebase/testing/nestjs";

import { GraphRunsModule } from "./graph-runs.module";
import { GraphRunsService } from "./graph-runs.service";

describe(GraphRunsModule, () => {
  it("exports the service", () => {
    expectModuleExports(GraphRunsModule, GraphRunsService);
  });
});
