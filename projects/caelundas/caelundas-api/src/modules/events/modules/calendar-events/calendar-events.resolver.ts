import { Args as Arguments, Query, Resolver } from "@nestjs/graphql";

import {
  CalendarEventsArguments,
  CalendarEventsResultEntity,
} from "./calendar-events.entities";
import { CalendarEventsReadService } from "./modules/calendar-events-read/calendar-events-read.service";

import type {
  CalendarEventsAnswer,
  CalendarEventsInput,
} from "./calendar-events.types";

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
      "Filters, groups, sorts, selects and pages calendar events, returning dataset timezone, whole-set metric values, and either a first-level groupPage or an eventPage.",
    name: "calendarEvents",
  })
  public async calendarEvents(
    @Arguments({ type: () => CalendarEventsArguments })
    input: CalendarEventsInput,
  ): Promise<CalendarEventsAnswer> {
    return this.calendarEventsReadService.read(input);
  }

  // 🖋️ Mutations

  // 🔗 Relations
}
