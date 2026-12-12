import { Module } from "@nestjs/common";

import { CaelundasDatabaseModule } from "@codebase/caelundas-db";

import { CalendarEventsService } from "./calendar-events.service";
import { FactsModule } from "./modules/facts/facts.module";
import { TagPathsModule } from "./modules/tag-paths/tag-paths.module";
import { TagsModule } from "./modules/tags/tags.module";

/**
 * Stores the events a run detects and reads them back by range and
 * location. Exports {@link CalendarEventsService}.
 */
@Module({
  controllers: [],
  exports: [CalendarEventsService],
  imports: [CaelundasDatabaseModule, FactsModule, TagPathsModule, TagsModule],
  providers: [CalendarEventsService],
})
export class CalendarEventsModule {}
