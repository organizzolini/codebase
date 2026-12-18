import { Module } from "@nestjs/common";

import { GroupingPeriodsModule } from "../../../../../../../grouping/modules/grouping-periods/grouping-periods.module";

import { CalendarEventsFilterService } from "./calendar-events-filter.service";

/**
 * Filter item validation and translation module for calendarEvents.
 */
@Module({
  controllers: [],
  exports: [CalendarEventsFilterService],
  imports: [GroupingPeriodsModule],
  providers: [CalendarEventsFilterService],
})
export class CalendarEventsFilterModule {}
