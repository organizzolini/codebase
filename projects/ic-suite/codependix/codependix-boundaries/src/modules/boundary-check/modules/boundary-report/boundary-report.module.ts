import { Module } from "@nestjs/common";

import { BoundaryReportService } from "./boundary-report.service";

/** Renders rule violations into the lines a run prints. */
@Module({
  controllers: [],
  exports: [BoundaryReportService],
  imports: [],
  providers: [BoundaryReportService],
})
export class BoundaryReportModule {}
