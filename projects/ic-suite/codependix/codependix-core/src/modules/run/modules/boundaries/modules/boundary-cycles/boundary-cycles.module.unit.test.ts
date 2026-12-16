import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { BoundaryCyclesModule } from "./boundary-cycles.module";
import { BoundaryCyclesService } from "./boundary-cycles.service";

describe(BoundaryCyclesModule, () => {
  it("exports and provides BoundaryCyclesService", () => {
    expectModuleExports(BoundaryCyclesModule, BoundaryCyclesService);
    expectModuleProvides(BoundaryCyclesModule, BoundaryCyclesService);
  });
});
