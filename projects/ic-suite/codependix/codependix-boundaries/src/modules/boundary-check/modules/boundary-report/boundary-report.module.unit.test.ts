import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { BoundaryReportModule } from "./boundary-report.module";
import { BoundaryReportService } from "./boundary-report.service";

describe(BoundaryReportModule, () => {
  it("exports and provides BoundaryReportService", () => {
    expectModuleExports(BoundaryReportModule, BoundaryReportService);
    expectModuleProvides(BoundaryReportModule, BoundaryReportService);
  });
});
