import { Module } from "@nestjs/common";

import { EventsModule } from "../events/events.module";
import { GroupingModule } from "../grouping/grouping.module";
import { MetricsModule } from "../metrics/metrics.module";
import { PagingModule } from "../paging/paging.module";
import { SelectingModule } from "../selecting/selecting.module";

import { GroupPagesResolver } from "./group-pages.resolver";
import { GroupPagesService } from "./group-pages.service";
import { GroupPagesMetricsModule } from "./modules/group-pages-metrics/group-pages-metrics.module";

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
  providers: [GroupPagesResolver, GroupPagesService],
})
export class GroupPagesModule {}
