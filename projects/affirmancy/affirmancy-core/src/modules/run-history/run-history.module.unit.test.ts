import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { RunHistoryModule } from "./run-history.module";
import { RunHistoryService } from "./run-history.service";

describe(RunHistoryModule, () => {
  it("provides and exports the service", () => {
    expectModuleProvides(RunHistoryModule, RunHistoryService);
    expectModuleExports(RunHistoryModule, RunHistoryService);
  });
});
