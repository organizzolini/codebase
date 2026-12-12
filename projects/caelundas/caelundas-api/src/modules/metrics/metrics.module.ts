import { Module } from "@nestjs/common";

import { EventsModule } from "../events/events.module";
import { FilteringModule } from "../filtering/filtering.module";
import { GroupingModule } from "../grouping/grouping.module";
import { TagsModule } from "../tags/tags.module";

import { MetricsResolver } from "./metrics.resolver";
import { MetricsService } from "./metrics.service";
import { FactsModule } from "./modules/facts/facts.module";
import { MeasuresModule } from "./modules/measures/measures.module";
import { MetricsRowsService } from "./modules/rows/metrics-rows.service";
import { MetricsTreeService } from "./modules/tree/metrics-tree.service";

/**
 * Metrics module: computes the metrics of the events that meet a filter, as
 * a whole and for the groups a grouping makes, from the measures.
 */
@Module({
  controllers: [],
  exports: [MetricsService],
  imports: [
    EventsModule,
    FactsModule,
    FilteringModule,
    GroupingModule,
    MeasuresModule,
    TagsModule,
  ],
  providers: [
    MetricsResolver,
    MetricsRowsService,
    MetricsService,
    MetricsTreeService,
  ],
})
export class MetricsModule {}
