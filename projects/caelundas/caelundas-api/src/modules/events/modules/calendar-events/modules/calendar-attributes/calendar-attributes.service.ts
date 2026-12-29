import { Injectable } from "@nestjs/common";

import { AttributesService } from "../../../../../attributes/attributes.service";
import { MeasuresService } from "../../../../../metrics/modules/measures/measures.service";
import { EventsService } from "../../../../events.service";
import { TIMEZONE } from "../../../events-query/events-query.constants";
import { CalendarEventsInputService } from "../calendar-events-input/calendar-events-input.service";

import { CALENDAR_LIMITS } from "./calendar-attributes.constants";

import type { CaelundasAttributesEntity } from "./calendar-attributes.entities";
import type { FilteringInput, GraphQLData } from "@codebase/interface";

/**
 * Reads everything a calendar query can name, each value counting the events
 * that meet the filter.
 */
@Injectable()
export class CalendarAttributesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly eventsService: EventsService,
    private readonly calendarEventsInputService: CalendarEventsInputService,
    private readonly measuresService: MeasuresService,
    private readonly attributesService: AttributesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Validates the filter, then answers the rows, limits, metrics and zone. */
  public async read(
    filtering?: GraphQLData<FilteringInput> | null,
  ): Promise<GraphQLData<CaelundasAttributesEntity>> {
    const [index, catalog] = await Promise.all([
      this.attributesService.index(),
      this.measuresService.getCatalog(),
    ]);
    const { dates, filter } = this.calendarEventsInputService.readFiltering(
      filtering,
      index,
    );
    const counts = await this.eventsService.countAttributes(
      dates,
      filter,
      index,
    );

    return {
      attributes: this.attributesService.toRows({ counts, index }),
      limits: CALENDAR_LIMITS,
      metrics: this.measuresService
        .describeCatalog(catalog)
        .metrics.map(({ icon, name, note, slug }) => ({
          icon,
          name,
          note,
          slug,
        })),
      timezone: TIMEZONE,
    };
  }
}
