import { Args as Arguments, Query, Resolver } from "@nestjs/graphql";

import { DERIVED_TAG_ROOTS } from "../events/events.constants";
import { EventsService } from "../events/events.service";
import { CalendarEventsArguments } from "../events/modules/calendar-events/calendar-events.inputs";
import { CalendarEventsInputService } from "../events/modules/calendar-events/modules/calendar-events-input/calendar-events-input.service";
import { MeasuresService } from "../metrics/modules/measures/measures.service";

import { EventTagRootEntity } from "./modules/facets/event-facet.entities";
import { TagsService } from "./tags.service";

import type { CalendarEventsInput } from "../events/modules/calendar-events/calendar-events.types";
import type { GraphQLData } from "@codebase/interface";

/**
 * Serves the tags query over the Caelundas database.
 */
@Resolver()
export class TagsResolver {
  // 🏗 Dependency Injection

  constructor(
    private readonly eventsService: EventsService,
    private readonly inputService: CalendarEventsInputService,
    private readonly measuresService: MeasuresService,
    private readonly tagsService: TagsService,
  ) {}

  // 🔎 Queries

  /**
   * Every tag root and its tags, counting the events that meet filtering, then derived roots.
   */
  @Query(() => [EventTagRootEntity], {
    description:
      "Every tag root and the tags beneath it, each counting the events that meet filtering, or every event when none is given, then the fields derived from each event's times.",
    name: "tags",
  })
  public async tags(
    @Arguments({ type: () => CalendarEventsArguments })
    input: CalendarEventsInput,
  ): Promise<GraphQLData<EventTagRootEntity>[]> {
    const [index, catalog] = await Promise.all([
      this.tagsService.index(),
      this.measuresService.getCatalog(),
    ]);
    const parsed = this.inputService.parse(input, index, catalog);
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

  // 🖋️ Mutations

  // 🔗 Relations
}
