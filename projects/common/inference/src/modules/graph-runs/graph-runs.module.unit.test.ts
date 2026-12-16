import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { CheckpointerService } from "../checkpointer/checkpointer.service";
import { ThreadService } from "../thread/thread.service";

import { GraphRunsModule } from "./graph-runs.module";
import { GraphRunsService } from "./graph-runs.service";

describe(GraphRunsModule, () => {
  it("provides the service, its checkpointer and the thread reader", () => {
    expectModuleProvides(GraphRunsModule, GraphRunsService);
    expectModuleProvides(GraphRunsModule, CheckpointerService);
    expectModuleProvides(GraphRunsModule, ThreadService);
  });

  it("exports the service", () => {
    expectModuleExports(GraphRunsModule, GraphRunsService);
  });
});
