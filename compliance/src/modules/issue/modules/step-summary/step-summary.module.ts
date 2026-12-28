import { Module } from "@nestjs/common";

import { StepSummaryService } from "./step-summary.service";

/** Provides the report publisher the issue and pull-request commands print through. */
@Module({
  controllers: [],
  exports: [StepSummaryService],
  imports: [],
  providers: [StepSummaryService],
})
export class StepSummaryModule {}
