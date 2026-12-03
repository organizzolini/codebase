import { Module } from "@nestjs/common";

import { TagsModule } from "../tags/tags.module";

import { EventsResolver } from "./events.resolver";
import { EventsService } from "./events.service";
import { EventFilterService } from "./modules/filtering/event-filter.service";
import { EventFilterCalendarFieldsService } from "./modules/filtering/modules/query-building/event-filter-calendar-fields.service";
import { EventFilterParametersService } from "./modules/filtering/modules/query-building/event-filter-parameters.service";
import { EventFilterNumbersService } from "./modules/filtering/modules/values/event-filter-numbers.service";
import { EventFilterValuesService } from "./modules/filtering/modules/values/event-filter-values.service";
import { EventGroupingService } from "./modules/grouping/event-grouping.service";
import { PresetsService } from "./modules/presets/presets.service";
import { TagFlagsService } from "./modules/tag-flags/tag-flags.service";
import { WindowsService } from "./modules/windows/windows.service";

/**
 * Events module: reads the calendar's events, tag facets and dataset span
 * from the Caelundas Postgres, through the connection that
 * `CaelundasDatabaseModule` opens.
 */
@Module({
  controllers: [],
  exports: [
    EventFilterParametersService,
    EventFilterService,
    EventGroupingService,
    EventsService,
    TagFlagsService,
  ],
  imports: [TagsModule],
  providers: [
    EventFilterCalendarFieldsService,
    EventFilterNumbersService,
    EventFilterParametersService,
    EventFilterService,
    EventFilterValuesService,
    EventGroupingService,
    EventsResolver,
    EventsService,
    PresetsService,
    TagFlagsService,
    WindowsService,
  ],
})
export class EventsModule {}
