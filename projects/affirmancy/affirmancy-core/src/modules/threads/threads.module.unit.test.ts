import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { ThreadsModule } from "./threads.module";
import { ThreadsService } from "./threads.service";

describe(ThreadsModule, () => {
  it("provides and exports the service", () => {
    expectModuleProvides(ThreadsModule, ThreadsService);
    expectModuleExports(ThreadsModule, ThreadsService);
  });
});
