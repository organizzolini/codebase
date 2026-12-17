import { Module } from "@nestjs/common";

import { EventsModule } from "../../../events/events.module";
import { FilteringModule } from "../../../events/modules/filtering/filtering.module";
import { GroupingModule } from "../../../events/modules/grouping/grouping.module";
import { TagsModule } from "../../../events/modules/tags/tags.module";
import { FactsModule } from "../facts/facts.module";
import { MeasuresModule } from "../measures/measures.module";
import { MetricsRowsModule } from "../metrics-rows/metrics-rows.module";
import { MetricsTreeModule } from "../metrics-tree/metrics-tree.module";

import { MetricsReadService } from "./metrics-read.service";

/**
 * Metrics read module: computes the metrics of the events that meet a filter,
 * as a whole and for the groups a grouping makes, from the measures.
 */
@Module({
  controllers: [],
  exports: [MetricsReadService],
  imports: [
    EventsModule,
    FactsModule,
    FilteringModule,
    GroupingModule,
    MeasuresModule,
    TagsModule,
    MetricsRowsModule,
    MetricsTreeModule,
  ],
  providers: [MetricsReadService],
})
export class MetricsReadModule {}
