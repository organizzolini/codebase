import { Module } from "@nestjs/common";

import { EventsModule } from "../events/events.module";
import { FilteringModule } from "../filtering/filtering.module";
import { GroupingModule } from "../grouping/grouping.module";
import { MeasuresModule } from "../measures/measures.module";

import { MetricsResolver } from "./metrics.resolver";
import { MetricsService } from "./metrics.service";
import { EventMetricsFactsService } from "./modules/facts/event-metrics-facts.service";
import { EventMetricsQueryService } from "./modules/query-building/event-metrics-query.service";

/**
 * Metrics module: computes the metrics of the events that meet a filter, as
 * a whole and for the groups a grouping makes, from the measures.
 */
@Module({
  controllers: [],
  exports: [MetricsService],
  imports: [EventsModule, FilteringModule, GroupingModule, MeasuresModule],
  providers: [
    EventMetricsFactsService,
    EventMetricsQueryService,
    MetricsResolver,
    MetricsService,
  ],
})
export class MetricsModule {}
