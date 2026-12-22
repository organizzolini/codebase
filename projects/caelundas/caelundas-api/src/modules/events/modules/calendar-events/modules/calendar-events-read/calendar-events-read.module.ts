import { Module } from "@nestjs/common";

import { MeasuresModule } from "../../../../../metrics/modules/measures/measures.module";
import { NaturalOrderModule } from "../../../../../tags/modules/natural-order/natural-order.module";
import { TagsModule } from "../../../../../tags/tags.module";
import { EventsModule } from "../../../../events.module";
import { GroupingModule } from "../../../grouping/grouping.module";
import { GroupingSqlModule } from "../../../grouping/modules/grouping-sql/grouping-sql.module";
import { PaginationModule } from "../../../pagination/pagination.module";
import { SelectionModule } from "../../../selection/selection.module";
import { SortingModule } from "../../../sorting/sorting.module";
import { CalendarEventsInputModule } from "../calendar-events-input/calendar-events-input.module";
import { CalendarEventsMeasureModule } from "../calendar-events-measure/calendar-events-measure.module";

import { CalendarEventsReadService } from "./calendar-events-read.service";

/**
 * Calendar events read module: composes filtering, grouping, sorting,
 * selection, pagination and metric evaluation for `CalendarEventsResolver`.
 */
@Module({
  controllers: [],
  exports: [CalendarEventsReadService],
  imports: [
    CalendarEventsInputModule,
    CalendarEventsMeasureModule,
    EventsModule,
    GroupingModule,
    GroupingSqlModule,
    MeasuresModule,
    NaturalOrderModule,
    PaginationModule,
    SelectionModule,
    SortingModule,
    TagsModule,
  ],
  providers: [CalendarEventsReadService],
})
export class CalendarEventsReadModule {}
