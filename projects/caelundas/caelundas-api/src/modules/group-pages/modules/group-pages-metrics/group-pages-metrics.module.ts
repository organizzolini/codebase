import { Module } from "@nestjs/common";

import { GroupPagesMetricsService } from "./group-pages-metrics.service";

/**
 * Group pages metrics module: lines the metric groups up with the event groups.
 */
@Module({
  controllers: [],
  exports: [GroupPagesMetricsService],
  imports: [],
  providers: [GroupPagesMetricsService],
})
export class GroupPagesMetricsModule {}
