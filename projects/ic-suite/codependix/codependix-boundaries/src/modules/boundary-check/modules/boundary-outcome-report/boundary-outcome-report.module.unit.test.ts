import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { BoundaryOutcomeReportModule } from "./boundary-outcome-report.module";
import { BoundaryOutcomeReportService } from "./boundary-outcome-report.service";

describe(BoundaryOutcomeReportModule, () => {
  it("exports and provides BoundaryOutcomeReportService", () => {
    expectModuleExports(
      BoundaryOutcomeReportModule,
      BoundaryOutcomeReportService,
    );
    expectModuleProvides(
      BoundaryOutcomeReportModule,
      BoundaryOutcomeReportService,
    );
  });
});
