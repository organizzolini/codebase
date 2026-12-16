import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { BoundariesModule } from "./boundaries.module";
import { BoundariesService } from "./boundaries.service";
import { BoundaryCyclesModule } from "./modules/boundary-cycles/boundary-cycles.module";
import { BoundarySelectorModule } from "./modules/boundary-selector/boundary-selector.module";

describe(BoundariesModule, () => {
  it("exports and provides BoundariesService", () => {
    expectModuleExports(BoundariesModule, BoundariesService);
    expectModuleProvides(BoundariesModule, BoundariesService);
  });

  it.each([BoundaryCyclesModule, BoundarySelectorModule])(
    "re-exports its child module %s",
    (child) => {
      expectModuleExports(BoundariesModule, child);
    },
  );
});
