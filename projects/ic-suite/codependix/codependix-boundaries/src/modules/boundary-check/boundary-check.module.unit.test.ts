import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { BoundaryCheckModule } from "./boundary-check.module";
import { BoundaryCheckService } from "./boundary-check.service";
import { BoundariesModule } from "./modules/boundaries/boundaries.module";
import { BoundaryFailureModule } from "./modules/boundary-failure/boundary-failure.module";
import { BoundaryGraphModule } from "./modules/boundary-graph/boundary-graph.module";
import { BoundaryOutcomeReportModule } from "./modules/boundary-outcome-report/boundary-outcome-report.module";
import { BoundaryReportModule } from "./modules/boundary-report/boundary-report.module";

const CHILD_MODULES = [
  BoundariesModule,
  BoundaryFailureModule,
  BoundaryGraphModule,
  BoundaryOutcomeReportModule,
  BoundaryReportModule,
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
