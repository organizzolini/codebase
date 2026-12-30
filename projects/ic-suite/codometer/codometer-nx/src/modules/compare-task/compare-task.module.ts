import { ChangesModule, ComparisonModule, RunModule } from "@codometer/core";
import { Module } from "@nestjs/common";

import { CompareTaskService } from "./compare-task.service";

/** Provides one run of the compare executor. */
@Module({
  controllers: [],
  exports: [CompareTaskService],
  imports: [ChangesModule, ComparisonModule, RunModule],
  providers: [CompareTaskService],
})
export class CompareTaskModule {}
