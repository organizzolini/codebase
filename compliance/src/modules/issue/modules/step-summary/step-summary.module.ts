import { Module } from "@nestjs/common";

import { StepSummaryService } from "./step-summary.service";

/** Provides the report publisher every compliance command prints through. */
@Module({
  controllers: [],
  exports: [StepSummaryService],
  imports: [],
  providers: [StepSummaryService],
})
export class StepSummaryModule {}
