import { Module } from "@nestjs/common";

import { QueryRootsModule } from "@codebase/interface";

import { CalendarEventsRootsService } from "./calendar-events-roots.service";

/**
 * Provides the writing out of the roots in a calendar query.
 */
@Module({
  controllers: [],
  exports: [CalendarEventsRootsService],
  imports: [QueryRootsModule],
  providers: [CalendarEventsRootsService],
})
export class CalendarEventsRootsModule {}
