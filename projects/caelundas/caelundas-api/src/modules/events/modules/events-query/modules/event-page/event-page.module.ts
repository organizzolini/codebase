import { Module } from "@nestjs/common";

import { FilteringModule } from "../../../../../filtering/filtering.module";
import { SortingModule } from "../../../sorting/sorting.module";

import { EventPageService } from "./event-page.service";

/**
 * Event page module: compiles a page of events through the shared builder.
 */
@Module({
  controllers: [],
  exports: [EventPageService],
  imports: [FilteringModule, SortingModule],
  providers: [EventPageService],
})
export class EventPageModule {}
