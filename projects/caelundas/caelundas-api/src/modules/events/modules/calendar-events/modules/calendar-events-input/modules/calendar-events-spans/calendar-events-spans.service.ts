import { BadRequestException, Injectable } from "@nestjs/common";

import { EventFilterValuesService } from "../../../../../../../filtering/modules/event-filter-values/event-filter-values.service";
import { MAXIMUM_SPANS } from "../../../../calendar-events.constants";

import type { EventSpanInputEntity } from "../../../../calendar-events.entities";
import type { DaySpan } from "../../../../calendar-events.types";
import type { GraphQLData } from "@codebase/interface";

/**
 * Validates the day spans a calendarEvents selection counts.
 */
@Injectable()
export class CalendarEventsSpansService {
  // 🏗 Dependency Injection

  constructor(
    private readonly eventFilterValuesService: EventFilterValuesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Reads one YYYY-MM-DD day that is a real calendar day, or rejects it.
   */
  private readDay(raw: string): string {
    const day = this.eventFilterValuesService.readDay(raw);

    if (day === null) {
      throw new BadRequestException(
        `A span day must be a real YYYY-MM-DD date: "${raw}".`,
      );
    }

    return day;
  }

  /**
   * Validates one span's first and last days, which must be real and in order.
   */
  private toDaySpan(span: GraphQLData<EventSpanInputEntity>): DaySpan {
    const first = this.readDay(span.first);
    const last = this.readDay(span.last);

    if (first > last) {
      throw new BadRequestException(
        `A span's first day must not be after its last day: "${first}" > "${last}".`,
      );
    }

    return { first, last };
  }

  // 🌎 Public Methods

  /**
   * Validates the spans of one read, in the order asked.
   */
  public toDaySpans(
    spans: readonly GraphQLData<EventSpanInputEntity>[],
  ): DaySpan[] {
    if (spans.length > MAXIMUM_SPANS) {
      throw new BadRequestException(
        `A read may ask for at most ${String(MAXIMUM_SPANS)} spans.`,
      );
    }

    return spans.map((span) => this.toDaySpan(span));
  }
}
