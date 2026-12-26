import { Args as Arguments, Query, Resolver } from "@nestjs/graphql";

import { QueryInput } from "@codebase/interface";

import {
  CALENDAR_EVENTS_METRICS_DESCRIPTION,
  CALENDAR_EVENTS_QUERY_DESCRIPTION,
} from "./calendar-events.constants";
import { CalendarEventsResultEntity } from "./calendar-events.entities";
import { CalendarEventsReadService } from "./modules/calendar-events-read/calendar-events-read.service";

import type { CalendarEventsAnswer } from "./calendar-events.types";
import type { GraphQLData } from "@codebase/interface";

/**
 * Serves the calendarEvents query over the Caelundas database.
 */
@Resolver()
export class CalendarEventsResolver {
  // 🏗 Dependency Injection

  constructor(
    private readonly calendarEventsReadService: CalendarEventsReadService,
  ) {}

  // 🔎 Queries

  /**
   * Filters, groups, sorts, selects and pages calendar events in one query.
   */
  @Query(() => CalendarEventsResultEntity, {
    description:
      "Filters, groups, sorts, selects and pages calendar events, returning their time zone and either a groupPage or an eventPage.",
    name: "calendarEvents",
  })
  public async calendarEvents(
    @Arguments("query", {
      description: CALENDAR_EVENTS_QUERY_DESCRIPTION,
      type: () => QueryInput,
    })
    query: GraphQLData<QueryInput>,
    @Arguments("metrics", {
      description: CALENDAR_EVENTS_METRICS_DESCRIPTION,
      nullable: true,
      type: () => [String],
    })
    metrics?: null | string[],
  ): Promise<CalendarEventsAnswer> {
    return this.calendarEventsReadService.read({
      ...(metrics === undefined ? {} : { metrics }),
      query,
    });
  }

  // 🖋️ Mutations

  // 🔗 Relations
}
