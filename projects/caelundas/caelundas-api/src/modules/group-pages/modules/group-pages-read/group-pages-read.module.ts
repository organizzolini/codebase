import { Module } from "@nestjs/common";

import { EventsModule } from "../../../events/events.module";
import { EventsReadModule } from "../../../events/modules/events-read/events-read.module";
import { GroupingModule } from "../../../events/modules/grouping/grouping.module";
import { PagingModule } from "../../../events/modules/paging/paging.module";
import { SelectingModule } from "../../../events/modules/selecting/selecting.module";
import { MetricsModule } from "../../../metrics/metrics.module";
import { GroupPagesMetricsModule } from "../group-pages-metrics/group-pages-metrics.module";
import { GroupingExtrasModule } from "../grouping-extras/grouping-extras.module";

import { GroupPagesReadService } from "./group-pages-read.service";

/**
 * Group pages read module: builds the pages of one level of the group tree at
 * a time, composing events, grouping, metrics, paging and selecting.
 */
@Module({
  controllers: [],
  exports: [GroupPagesReadService],
  imports: [
    EventsModule,
    EventsReadModule,
    GroupingExtrasModule,
    GroupingModule,
    GroupPagesMetricsModule,
    MetricsModule,
    PagingModule,
    SelectingModule,
  ],
  providers: [GroupPagesReadService],
})
export class GroupPagesReadModule {}
