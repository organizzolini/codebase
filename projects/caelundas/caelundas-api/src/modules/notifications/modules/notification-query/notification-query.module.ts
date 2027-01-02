import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { CalendarEvent } from "@codebase/caelundas-db";

import { AttributesModule } from "../../../attributes/attributes.module";
import { EventsModule } from "../../../events/events.module";
import { CalendarEventsInputModule } from "../../../events/modules/calendar-events/modules/calendar-events-input/calendar-events-input.module";
import { EventsQueryModule } from "../../../events/modules/events-query/events-query.module";
import { FilteringModule } from "../../../filtering/filtering.module";

import { NotificationQueryService } from "./notification-query.service";

/**
 * Notification query module: reads when the events of a query happen, start
 * and end.
 */
@Module({
  controllers: [],
  exports: [NotificationQueryService],
  imports: [
    TypeOrmModule.forFeature([CalendarEvent]),
    AttributesModule,
    CalendarEventsInputModule,
    EventsModule,
    EventsQueryModule,
    FilteringModule,
  ],
  providers: [NotificationQueryService],
})
export class NotificationQueryModule {}
