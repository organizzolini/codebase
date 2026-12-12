import { describe, it } from "vitest";

import { expectModuleExports } from "@codebase/testing/nestjs";

import { LearnPhonotacticsModule } from "./learn-phonotactics.module";
import { LearnPhonotacticsService } from "./learn-phonotactics.service";

describe(LearnPhonotacticsModule, () => {
  it("exports the service", () => {
    expectModuleExports(LearnPhonotacticsModule, LearnPhonotacticsService);
  });
});
