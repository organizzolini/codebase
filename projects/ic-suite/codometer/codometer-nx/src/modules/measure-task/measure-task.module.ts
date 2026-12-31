import { RunModule } from "@codometer/core";
import { Module } from "@nestjs/common";

import { WeighedFilesModule } from "../weighed-files/weighed-files.module";

import { MeasureTaskService } from "./measure-task.service";

/** Provides the planning and settling of measure tasks. */
@Module({
  controllers: [],
  exports: [MeasureTaskService],
  imports: [RunModule, WeighedFilesModule],
  providers: [MeasureTaskService],
})
export class MeasureTaskModule {}
