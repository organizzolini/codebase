import { Module } from "@nestjs/common";

import { GroupingModule } from "../../../grouping/grouping.module";
import { TagsModule } from "../../../tags/tags.module";
import { EventsModule } from "../../events.module";
import { EventsResolver } from "../../events.resolver";
import { FilteringReadModule } from "../filtering-read/filtering-read.module";
import { PaginationModule } from "../pagination/pagination.module";
import { SelectionModule } from "../selection/selection.module";
import { SortingModule } from "../sorting/sorting.module";

import { EventsReadService } from "./events-read.service";

/**
 * Events read module: reads the events of a paged query after cleaning it, and
 * serves the events queries, which need it and the events module both.
 */
@Module({
  controllers: [],
  exports: [EventsReadService],
  imports: [
    EventsModule,
    FilteringReadModule,
    GroupingModule,
    PaginationModule,
    SelectionModule,
    SortingModule,
    TagsModule,
  ],
  providers: [EventsReadService, EventsResolver],
})
export class EventsReadModule {}
