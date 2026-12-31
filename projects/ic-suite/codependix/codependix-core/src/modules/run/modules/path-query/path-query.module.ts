import { Module } from "@nestjs/common";

import { MeasurementModule } from "../measurement/measurement.module";

import { PathQueryService } from "./path-query.service";

/** Provides path query and rendering services across graph levels. */
@Module({
  controllers: [],
  exports: [PathQueryService],
  imports: [MeasurementModule],
  providers: [PathQueryService],
})
export class PathQueryModule {}
