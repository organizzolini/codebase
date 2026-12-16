import { Module } from "@nestjs/common";

import { PathReportService } from "./path-report.service";

/** Provides the rendering of path query results. */
@Module({
  controllers: [],
  exports: [PathReportService],
  imports: [],
  providers: [PathReportService],
})
export class PathReportModule {}
