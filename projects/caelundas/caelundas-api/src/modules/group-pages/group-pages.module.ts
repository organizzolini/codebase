import { Module } from "@nestjs/common";

import { EventsModule } from "../events/events.module";
import { FilteringModule } from "../filtering/filtering.module";
import { GroupingModule } from "../grouping/grouping.module";
import { MetricsModule } from "../metrics/metrics.module";
import { PagingModule } from "../paging/paging.module";
import { SelectingModule } from "../selecting/selecting.module";
import { SortingModule } from "../sorting/sorting.module";
import { TagsModule } from "../tags/tags.module";

import { GroupPagesMetricsService } from "./group-pages-metrics.service";
import { GroupPagesResolver } from "./group-pages.resolver";
import { GroupPagesService } from "./group-pages.service";

/**
 * Group pages module: reads the group tree one level at a time, composing
 * the events, grouping, paging, selecting and sorting the eventPage query
 * reads, so none of them imports this one.
 */
@Module({
  controllers: [],
  exports: [GroupPagesService],
  imports: [
    EventsModule,
    FilteringModule,
    GroupingModule,
    MetricsModule,
    PagingModule,
    SelectingModule,
    SortingModule,
    TagsModule,
  ],
  providers: [GroupPagesMetricsService, GroupPagesResolver, GroupPagesService],
})
export class GroupPagesModule {}
