import { Module } from "@nestjs/common";

import { BoundaryOutcomeReportService } from "./boundary-outcome-report.service";
import { BoundaryReportService } from "./boundary-report.service";

/** Provides the rendering of a boundary pass's findings: log lines, JSON, and Markdown. */
@Module({
  controllers: [],
  exports: [BoundaryOutcomeReportService, BoundaryReportService],
  imports: [],
  providers: [BoundaryOutcomeReportService, BoundaryReportService],
})
export class BoundaryReportModule {}
