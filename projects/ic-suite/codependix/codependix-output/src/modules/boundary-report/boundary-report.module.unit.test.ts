import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { BoundaryOutcomeReportService } from "./boundary-outcome-report.service";
import { BoundaryReportModule } from "./boundary-report.module";
import { BoundaryReportService } from "./boundary-report.service";

const SERVICES = [BoundaryOutcomeReportService, BoundaryReportService];

describe(BoundaryReportModule, () => {
  it.each(SERVICES)("exports and provides %s", (service) => {
    expectModuleExports(BoundaryReportModule, service);
    expectModuleProvides(BoundaryReportModule, service);
  });
});
