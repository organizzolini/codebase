import { Module } from "@nestjs/common";

import { BoundaryReportModule } from "../boundary-report/boundary-report.module";

import { BoundaryOutcomeReportService } from "./boundary-outcome-report.service";

/** Reports what a boundary pass found as lines, JSON, and a Markdown section. */
@Module({
  controllers: [],
  exports: [BoundaryOutcomeReportService],
  imports: [BoundaryReportModule],
  providers: [BoundaryOutcomeReportService],
})
export class BoundaryOutcomeReportModule {}
