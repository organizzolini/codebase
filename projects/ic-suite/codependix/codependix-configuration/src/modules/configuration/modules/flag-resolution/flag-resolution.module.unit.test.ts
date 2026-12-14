import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { FlagResolutionModule } from "./flag-resolution.module";
import { FlagResolutionService } from "./flag-resolution.service";

describe(FlagResolutionModule, () => {
  it("exports and provides FlagResolutionService", () => {
    expectModuleExports(FlagResolutionModule, FlagResolutionService);
    expectModuleProvides(FlagResolutionModule, FlagResolutionService);
  });
});
