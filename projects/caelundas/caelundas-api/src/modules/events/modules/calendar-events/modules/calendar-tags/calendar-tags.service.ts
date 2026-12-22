import { Injectable } from "@nestjs/common";

import { MeasuresService } from "../../../../../metrics/modules/measures/measures.service";
import { EventTagRootEntity } from "../../../../../tags/modules/facets/event-facet.entities";
import { TagsService } from "../../../../../tags/tags.service";
import { DERIVED_TAG_ROOTS } from "../../../../events.constants";
import { EventsService } from "../../../../events.service";
import { CalendarEventsInputService } from "../calendar-events-input/calendar-events-input.service";

import type { CalendarEventsInput } from "../../calendar-events.types";
import type { GraphQLData } from "@codebase/interface";

/**
 * Reads tag facets filtered by calendarEvents inputs and appends derived time roots.
 */
@Injectable()
export class CalendarTagsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly eventsService: EventsService,
    private readonly calendarEventsInputService: CalendarEventsInputService,
    private readonly measuresService: MeasuresService,
    private readonly tagsService: TagsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Validates inputs, counts tag facets over matching events, and appends derived roots.
   */
  public async read(
    input: CalendarEventsInput,
  ): Promise<GraphQLData<EventTagRootEntity>[]> {
    const [index, catalog] = await Promise.all([
      this.tagsService.index(),
      this.measuresService.getCatalog(),
    ]);
    const parsed = this.calendarEventsInputService.parse(input, index, catalog);
    const roots = await this.eventsService.findFacets(
      { dates: parsed.dates },
      parsed.filter,
      index,
    );

    return [
      ...roots.map((root) =>
        Object.assign(new EventTagRootEntity(), root, { isDerived: false }),
      ),
      ...DERIVED_TAG_ROOTS,
    ];
  }
}
