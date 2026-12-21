import { Module } from "@nestjs/common";

import { MeasuresModule } from "../../../../../metrics/modules/measures/measures.module";
import { TagsModule } from "../../../../../tags/tags.module";
import { EventsModule } from "../../../../events.module";
import { CalendarEventsInputModule } from "../calendar-events-input/calendar-events-input.module";

import { CalendarTagsResolver } from "./calendar-tags.resolver";
import { CalendarTagsService } from "./calendar-tags.service";

/**
 * Calendar tags module: serves the tags GraphQL query using calendar event filters.
 */
@Module({
  controllers: [],
  exports: [CalendarTagsService],
  imports: [
    CalendarEventsInputModule,
    EventsModule,
    MeasuresModule,
    TagsModule,
  ],
  providers: [CalendarTagsResolver, CalendarTagsService],
})
export class CalendarTagsModule {}
