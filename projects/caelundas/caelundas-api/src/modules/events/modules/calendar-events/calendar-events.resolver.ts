import { Args as Arguments, Query, Resolver } from "@nestjs/graphql";

import { CalendarEventsResultEntity } from "./calendar-events.entities";
import { CalendarEventsArguments } from "./calendar-events.inputs";
import { CalendarEventsService } from "./calendar-events.service";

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

  constructor(private readonly calendarEventsService: CalendarEventsService) {}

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
    return this.calendarEventsService.read(input);
  }

  // 🖋️ Mutations

  // 🔗 Relations
}
