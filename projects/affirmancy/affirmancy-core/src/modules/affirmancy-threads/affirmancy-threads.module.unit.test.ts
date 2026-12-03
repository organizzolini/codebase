import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { AffirmancyThreadsModule } from "./affirmancy-threads.module";
import { AffirmancyThreadsService } from "./affirmancy-threads.service";

describe(AffirmancyThreadsModule, () => {
  it("provides and exports the service", () => {
    expectModuleProvides(AffirmancyThreadsModule, AffirmancyThreadsService);
    expectModuleExports(AffirmancyThreadsModule, AffirmancyThreadsService);
  });
});
