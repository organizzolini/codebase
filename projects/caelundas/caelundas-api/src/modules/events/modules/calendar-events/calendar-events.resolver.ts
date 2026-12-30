import { Args as Arguments, Query, Resolver } from "@nestjs/graphql";

import { QueryInput, QueryPathsService } from "@codebase/interface";

import {
  CALENDAR_EVENTS_METRICS_DESCRIPTION,
  CALENDAR_EVENTS_QUERY_DESCRIPTION,
} from "./calendar-events.constants";
import { CalendarEventsResultEntity } from "./calendar-events.entities";
import { CalendarEventsReadService } from "./modules/calendar-events-read/calendar-events-read.service";

import type { CalendarEventsAnswer } from "./calendar-events.types";
import type { GraphQLData } from "@codebase/interface";

/**
 * Serves the calendarEvents and calendarEventsByPath queries over the Caelundas database.
 */
@Resolver()
export class CalendarEventsResolver {
  // 🏗 Dependency Injection

  constructor(
    private readonly calendarEventsReadService: CalendarEventsReadService,
    private readonly queryPathsService: QueryPathsService,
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
    return this.queryPathsService.firstOf(
      await this.calendarEventsReadService.read({ metrics, queries: [query] }),
    );
  }

  /** The same answer for each of several opened paths. */
  @Query(() => [CalendarEventsResultEntity], {
    description:
      "What `calendarEvents` answers for each opened path, in the paths' order: 1 to 32 different ones, all equally deep, with no `path` in the query. Several take at most 25,000 groups in all, or 3,200 events, their number times the page's size.",
    name: "calendarEventsByPath",
  })
  public async calendarEventsByPath(
    @Arguments("query", {
      description: CALENDAR_EVENTS_QUERY_DESCRIPTION,
      type: () => QueryInput,
    })
    query: GraphQLData<QueryInput>,
    @Arguments("paths", { type: () => [[String]] })
    paths: string[][],
    @Arguments("metrics", {
      description: CALENDAR_EVENTS_METRICS_DESCRIPTION,
      nullable: true,
      type: () => [String],
    })
    metrics?: null | string[],
  ): Promise<CalendarEventsAnswer[]> {
    return this.calendarEventsReadService.read({
      metrics,
      queries: this.queryPathsService.queriesOf(query, paths),
    });
  }

  // 🖋️ Mutations

  // 🔗 Relations
}
