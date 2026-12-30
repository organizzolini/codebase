import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { BoundaryReportModule } from "../boundary-report/boundary-report.module";

import { ReportingService } from "./reporting.service";

/** Provides `MeasureCommand`'s findings-logging and pass/fail-weighing pass. */
@Module({
  controllers: [],
  exports: [ReportingService],
  imports: [BoundaryReportModule, LoggerModule],
  providers: [ReportingService],
})
export class ReportingModule {}
