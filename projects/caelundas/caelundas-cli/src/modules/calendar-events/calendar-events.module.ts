import { Module } from "@nestjs/common";

import { CaelundasDatabaseModule } from "@codebase/caelundas-db";

import { FactsModule } from "../facts/facts.module";
import { TagsModule } from "../tags/tags.module";

import { CalendarEventsService } from "./calendar-events.service";

/**
 * Stores the events a run detects and reads them back by range and
 * location. Exports {@link CalendarEventsService}.
 */
@Module({
  controllers: [],
  exports: [CalendarEventsService],
  imports: [CaelundasDatabaseModule, FactsModule, TagsModule],
  providers: [CalendarEventsService],
})
export class CalendarEventsModule {}
