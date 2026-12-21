import { Args as Arguments, Query, Resolver } from "@nestjs/graphql";

import { EventTagRootEntity } from "../../../../../tags/modules/facets/event-facet.entities";
import { CalendarEventsArguments } from "../../calendar-events.entities";

import { CalendarTagsService } from "./calendar-tags.service";

import type { CalendarEventsInput } from "../../calendar-events.types";
import type { GraphQLData } from "@codebase/interface";

/**
 * Serves the tags query over the Caelundas database.
 */
@Resolver()
export class CalendarTagsResolver {
  // 🏗 Dependency Injection

  constructor(private readonly calendarTagsService: CalendarTagsService) {}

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
    return this.calendarTagsService.read(input);
  }

  // 🖋️ Mutations

  // 🔗 Relations
}
