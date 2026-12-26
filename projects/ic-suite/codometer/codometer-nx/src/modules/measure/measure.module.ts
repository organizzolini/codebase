import { RunModule } from "@codometer/core";
import { Module } from "@nestjs/common";

import { MeasureService } from "./measure.service";

/** Provides the planning and settling of measure tasks. */
@Module({
  controllers: [],
  exports: [MeasureService],
  imports: [RunModule],
  providers: [MeasureService],
})
export class MeasureModule {}
