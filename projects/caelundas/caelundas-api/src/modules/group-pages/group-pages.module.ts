import { Module } from "@nestjs/common";

import { EventsModule } from "../events/events.module";
import { PagingModule } from "../events/modules/paging/paging.module";
import { SelectingModule } from "../events/modules/selecting/selecting.module";
import { GroupingModule } from "../grouping/grouping.module";
import { MetricsModule } from "../metrics/metrics.module";

import { GroupPagesResolver } from "./group-pages.resolver";
import { GroupPagesService } from "./group-pages.service";
import { GroupPagesMetricsModule } from "./modules/group-pages-metrics/group-pages-metrics.module";
import { GroupingExtrasService } from "./modules/grouping-extras/grouping-extras.service";

/**
 * Group pages module: reads the group tree one level at a time, composing
 * what the eventPage query reads, so none of it imports this module.
 */
@Module({
  controllers: [],
  exports: [GroupPagesService],
  imports: [
    EventsModule,
    GroupingModule,
    GroupPagesMetricsModule,
    MetricsModule,
    PagingModule,
    SelectingModule,
  ],
  providers: [GroupingExtrasService, GroupPagesResolver, GroupPagesService],
})
export class GroupPagesModule {}
