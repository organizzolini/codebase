import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { IgnoreRulesModule } from "./ignore-rules.module";
import { IgnoreRulesService } from "./ignore-rules.service";

describe(IgnoreRulesModule, () => {
  it("exports and provides IgnoreRulesService", () => {
    expectModuleExports(IgnoreRulesModule, IgnoreRulesService);
    expectModuleProvides(IgnoreRulesModule, IgnoreRulesService);
  });
});
