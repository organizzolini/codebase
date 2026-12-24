import { Module } from "@nestjs/common";

import { CaelundasDatabaseModule } from "@codebase/caelundas-db";

import { CalendarEventsService } from "./calendar-events.service";
import { TagPathsModule } from "./modules/tag-paths/tag-paths.module";
import { TagMetadataModule } from "./modules/tags/modules/tag-metadata/tag-metadata.module";
import { TagsModule } from "./modules/tags/tags.module";

/**
 * Stores the events a run detects and reads them back by range and
 * location. Exports {@link CalendarEventsService}.
 */
@Module({
  controllers: [],
  exports: [CalendarEventsService],
  imports: [
    CaelundasDatabaseModule,
    TagMetadataModule,
    TagPathsModule,
    TagsModule,
  ],
  providers: [CalendarEventsService],
})
export class CalendarEventsModule {}
