import { Module } from "@nestjs/common";

import { EventsModule } from "../events/events.module";
import { EventsReadModule } from "../events/modules/events-read/events-read.module";
import { PaginationModule } from "../events/modules/pagination/pagination.module";
import { SelectionModule } from "../events/modules/selection/selection.module";
import { GroupingModule } from "../grouping/grouping.module";
import { MetricsModule } from "../metrics/metrics.module";

import { GroupPagesResolver } from "./group-pages.resolver";
import { GroupPagesService } from "./group-pages.service";
import { GroupPagesMetricsModule } from "./modules/group-pages-metrics/group-pages-metrics.module";
import { GroupingExtrasModule } from "./modules/grouping-extras/grouping-extras.module";

/**
 * Group pages module: reads the group tree one level at a time, composing
 * what the eventPage query reads, so none of it imports this module.
 */
@Module({
  controllers: [],
  exports: [GroupPagesService],
  imports: [
    EventsModule,
    EventsReadModule,
    GroupingExtrasModule,
    GroupingModule,
    GroupPagesMetricsModule,
    MetricsModule,
    PaginationModule,
    SelectionModule,
  ],
  providers: [GroupPagesResolver, GroupPagesService],
})
export class GroupPagesModule {}
