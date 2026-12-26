import { Module } from "@nestjs/common";

import { AttributesModule } from "../../../../../attributes/attributes.module";
import { MeasuresModule } from "../../../../../metrics/modules/measures/measures.module";
import { EventsModule } from "../../../../events.module";
import { CalendarEventsInputModule } from "../calendar-events-input/calendar-events-input.module";

import { CalendarAttributesResolver } from "./calendar-attributes.resolver";
import { CalendarAttributesService } from "./calendar-attributes.service";

/**
 * Calendar attributes module: serves the attributes GraphQL query using calendar event filters.
 */
@Module({
  controllers: [],
  exports: [CalendarAttributesService],
  imports: [
    CalendarEventsInputModule,
    EventsModule,
    MeasuresModule,
    AttributesModule,
  ],
  providers: [CalendarAttributesResolver, CalendarAttributesService],
})
export class CalendarAttributesModule {}
