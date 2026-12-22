import { Injectable } from "@nestjs/common";

import { eventFilterGroupSchema } from "./filtering.constants";
import {
  CALENDAR_FIELD_IDS,
  CALENDAR_OPERATORS,
} from "./modules/event-filter-calendar-fields/event-filter-calendar-fields.constants";
import { EventFilterCalendarFieldsService } from "./modules/event-filter-calendar-fields/event-filter-calendar-fields.service";
import { EventFilterValuesService } from "./modules/event-filter-values/event-filter-values.service";
import { FilterableService } from "./modules/filterable/filterable.service";

import type { TagIndex } from "../tags/tags.types";
import type { DateRange, EventFilterGroup } from "./filtering.types";
import type { EventFilterGroupInput } from "./modules/filterable/filterable.types";

/**
 * Validates the filter a query was given; the date facet is one rule of it,
 * read apart to bound the events the SQL matches.
 */
@Injectable()
export class FilteringService {
  // 🏗 Dependency Injection

  constructor(
    private readonly calendarFieldsService: EventFilterCalendarFieldsService,
    private readonly filterableService: FilterableService,
    private readonly valuesService: EventFilterValuesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Validates a query's filter: `null` for none, a `ZodError` for a
   * malformed one.
   */
  public parse(filter: unknown): EventFilterGroup | null {
    return filter === null || filter === undefined
      ? null
      : eventFilterGroupSchema.parse(filter);
  }

  /**
   * Sanitizes, parses, and reads the bounding and overlap date ranges of a filter.
   */
  public read(
    rawFilter: EventFilterGroupInput | null | undefined,
    index: TagIndex,
  ): {
    dates: DateRange | null;
    filter: EventFilterGroup | null;
    overlapDates: DateRange | null;
  } {
    const filter = this.parse(
      this.filterableService.sanitize(rawFilter, index),
    );

    return {
      dates: this.readBoundingDateRange(filter),
      filter,
      overlapDates: this.readOverlapDateRange(filter),
    };
  }

  /**
   * The days bounding SQL pre-filtering: the explicit `between` rule first,
   * else the first positive top-level time-key rule; none when none bounds dates.
   */
  public readBoundingDateRange(
    filter: EventFilterGroup | null,
  ): DateRange | null {
    const explicit = this.readDateRange(filter);

    if (explicit !== null || filter?.combinator !== "and") {
      return explicit;
    }

    for (const rule of filter.rules) {
      const range = this.calendarFieldsService.readTimeKeyDateRange(rule);

      if (range !== null) {
        return range;
      }
    }

    return null;
  }

  /**
   * The days of the filter's date facet: the first finished `between` rule of
   * its top level; none when it has none.
   */
  public readDateRange(filter: EventFilterGroup | null): DateRange | null {
    if (filter?.combinator !== "and") {
      return null;
    }

    for (const rule of filter.rules) {
      if (
        !rule.negated &&
        rule.operator === CALENDAR_OPERATORS.between &&
        rule.path.join(".") === CALENDAR_FIELD_IDS.date
      ) {
        const range = this.valuesService.readDateRange(rule.values);

        if (range !== null) {
          return range;
        }
      }
    }

    return null;
  }

  /**
   * The overlap window for clipping `during_*` groups: the explicit `between`
   * rule or a positive top-level `during_*` time-key rule; never start/end edges.
   */
  public readOverlapDateRange(
    filter: EventFilterGroup | null,
  ): DateRange | null {
    const explicit = this.readDateRange(filter);

    if (explicit !== null || filter?.combinator !== "and") {
      return explicit;
    }

    for (const rule of filter.rules) {
      const range = this.calendarFieldsService.readTimeKeyDateRange(rule, true);

      if (range !== null) {
        return range;
      }
    }

    return null;
  }
}
