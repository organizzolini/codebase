import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { BoundariesModule } from "../../boundaries.module";

import { BoundaryCheckModule } from "./boundary-check.module";
import { BoundaryCheckService } from "./boundary-check.service";
import { BoundaryFailureModule } from "./modules/boundary-failure/boundary-failure.module";
import { BoundaryGraphModule } from "./modules/boundary-graph/boundary-graph.module";

const CHILD_MODULES = [
  BoundariesModule,
  BoundaryFailureModule,
  BoundaryGraphModule,
];

describe(BoundaryCheckModule, () => {
  it("exports and provides BoundaryCheckService", () => {
    expectModuleExports(BoundaryCheckModule, BoundaryCheckService);
    expectModuleProvides(BoundaryCheckModule, BoundaryCheckService);
  });

  it.each(CHILD_MODULES)("re-exports its child module %s", (child) => {
    expectModuleExports(BoundaryCheckModule, child);
  });
});
