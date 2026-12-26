import { Module } from "@nestjs/common";

import { CaelundasDatabaseModule } from "@codebase/caelundas-db";

import { CalendarEventsService } from "./calendar-events.service";
import { AttributePathsModule } from "./modules/attribute-paths/attribute-paths.module";
import { AttributesModule } from "./modules/attributes/attributes.module";
import { AttributeMetadataModule } from "./modules/attributes/modules/attribute-metadata/attribute-metadata.module";

/**
 * Stores the events a run detects and reads them back by range and
 * location. Exports {@link CalendarEventsService}.
 */
@Module({
  controllers: [],
  exports: [CalendarEventsService],
  imports: [
    CaelundasDatabaseModule,
    AttributeMetadataModule,
    AttributePathsModule,
    AttributesModule,
  ],
  providers: [CalendarEventsService],
})
export class CalendarEventsModule {}
