import { Injectable } from "@nestjs/common";

import { eventFilterGroupSchema } from "./filtering.constants";
import {
  CALENDAR_FIELD_IDS,
  CALENDAR_OPERATORS,
  TAG_FIELD_PREFIX,
  TAG_OPERATOR_NAMES,
  TAG_OPERATORS,
} from "./modules/event-filter-calendar-fields/event-filter-calendar-fields.constants";
import { EventFilterCalendarFieldsService } from "./modules/event-filter-calendar-fields/event-filter-calendar-fields.service";
import { EventFilterNumbersService } from "./modules/event-filter-numbers/event-filter-numbers.service";
import { EventFilterValuesService } from "./modules/event-filter-values/event-filter-values.service";
import { FilterableService } from "./modules/filterable/filterable.service";

import type { TagIndex } from "../tags/tags.types";
import type {
  DateRange,
  EventFilterGroup,
  EventFilterRule,
  EventPredicate,
} from "./filtering.types";
import type { EventFilterGroupInput } from "./modules/filterable/filterable.types";

/**
 * Validates the filter a query was given and turns it into a test of an
 * event; the date facet is one rule of it, read apart to bound what is loaded.
 */
@Injectable()
export class FilteringService {
  // 🏗 Dependency Injection

  constructor(
    private readonly eventFilterCalendarFieldsService: EventFilterCalendarFieldsService,
    private readonly filterableService: FilterableService,
    private readonly eventFilterNumbersService: EventFilterNumbersService,
    private readonly eventFilterValuesService: EventFilterValuesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Joins a group's tests under its combinator; none when it holds none.
   */
  private compileGroup(
    group: EventFilterGroup,
    index: TagIndex,
  ): EventPredicate | null {
    const parts: EventPredicate[] = [];

    // Loops rather than mapping callbacks, which would count as one more
    // frame on every nested group's call stack.
    for (const rule of group.rules) {
      const part = this.compileRule(rule, index);

      if (part !== null) {
        parts.push(part);
      }
    }

    for (const child of group.groups) {
      const part = this.compileGroup(child, index);

      if (part !== null) {
        parts.push(part);
      }
    }

    if (parts.length === 0) {
      return null;
    }

    return group.combinator === "and"
      ? (event) => parts.every((part) => part(event))
      : (event) => parts.some((part) => part(event));
  }

  /**
   * Compiles one rule by its field, flipping it when the rule is negated.
   */
  private compileRule(
    rule: EventFilterRule,
    index: TagIndex,
  ): EventPredicate | null {
    const fieldId = rule.path.join(".");
    let compiled: EventPredicate | null;

    // A rule that compares a number reads it straight away; any other picks
    // from a list, so each kind compiles through its own method.
    if (fieldId.startsWith(TAG_FIELD_PREFIX) || fieldId === "") {
      compiled =
        fieldId.startsWith(TAG_FIELD_PREFIX) &&
        this.eventFilterNumbersService.isNumberOperator(rule.operator)
          ? this.eventFilterNumbersService.compileTagNumberRule(
              fieldId.slice(TAG_FIELD_PREFIX.length),
              rule,
              index,
            )
          : this.compileTagRule(
              rule.operator,
              this.eventFilterValuesService.readTexts(rule.values),
              index,
            );
    } else {
      compiled = this.eventFilterNumbersService.isCalendarNumberRule(
        fieldId,
        rule.operator,
      )
        ? this.eventFilterNumbersService.compileCalendarNumberRule(
            rule,
            fieldId,
          )
        : this.eventFilterCalendarFieldsService.compileCalendarRule(rule);
    }

    if (compiled === null || !rule.negated) {
      return compiled;
    }

    const test = compiled;

    return (event) => !test(event);
  }

  /**
   * Compiles a tag rule. Time keys test their edge; picked tags match their
   * descendants; unknown keys match nothing.
   */
  private compileTagRule(
    operator: string,
    tagKeys: readonly string[],
    index: TagIndex,
  ): EventPredicate | null {
    if (tagKeys.length === 0 || !TAG_OPERATOR_NAMES.includes(operator)) {
      return null;
    }

    const tests: EventPredicate[] = [];

    for (const key of tagKeys) {
      const timeTest =
        this.eventFilterCalendarFieldsService.compileTimeKey(key);

      if (timeTest !== null) {
        tests.push(timeTest);
        continue;
      }

      const id = index.idByKey.get(key);

      tests.push(
        id === undefined ? () => false : (event) => event.allTagIds.has(id),
      );
    }

    if (operator === TAG_OPERATORS.hasAllOf) {
      return (event) => tests.every((test) => test(event));
    }

    return operator === TAG_OPERATORS.isAnyOf ||
      operator === TAG_OPERATORS.hasAnyOf
      ? (event) => tests.some((test) => test(event))
      : (event) => !tests.some((test) => test(event));
  }

  // 🌎 Public Methods

  /**
   * The filter as a test of an event. Unfinished rules drop; an empty tree is `null`.
   */
  public compile(
    filter: EventFilterGroup | null | undefined,
    index: TagIndex,
  ): EventPredicate | null {
    return filter === null || filter === undefined
      ? null
      : this.compileGroup(filter, index);
  }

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
      const range =
        this.eventFilterCalendarFieldsService.readTimeKeyDateRange(rule);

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
        const range = this.eventFilterValuesService.readDateRange(rule.values);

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
      const range = this.eventFilterCalendarFieldsService.readTimeKeyDateRange(
        rule,
        true,
      );

      if (range !== null) {
        return range;
      }
    }

    return null;
  }
}
