import { RunModule } from "@codometer/core";
import { Module } from "@nestjs/common";

import { MeasureTaskService } from "./measure-task.service";

/** Provides the planning and settling of measure tasks. */
@Module({
  controllers: [],
  exports: [MeasureTaskService],
  imports: [RunModule],
  providers: [MeasureTaskService],
})
export class MeasureTaskModule {}
