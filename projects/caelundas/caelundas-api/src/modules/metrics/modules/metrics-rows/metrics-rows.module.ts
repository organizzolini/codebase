import { Module } from "@nestjs/common";

import { MetricsRowsService } from "./metrics-rows.service";

/**
 * Metrics rows module: reads the events of a metrics query into rows, over the spans of its days and the span before.
 */
@Module({
  controllers: [],
  exports: [MetricsRowsService],
  imports: [],
  providers: [MetricsRowsService],
})
export class MetricsRowsModule {}
