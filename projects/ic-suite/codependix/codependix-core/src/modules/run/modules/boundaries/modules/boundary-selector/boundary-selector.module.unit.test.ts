import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { BoundarySelectorModule } from "./boundary-selector.module";
import { BoundarySelectorService } from "./boundary-selector.service";

describe(BoundarySelectorModule, () => {
  it("exports and provides BoundarySelectorService", () => {
    expectModuleExports(BoundarySelectorModule, BoundarySelectorService);
    expectModuleProvides(BoundarySelectorModule, BoundarySelectorService);
  });
});
