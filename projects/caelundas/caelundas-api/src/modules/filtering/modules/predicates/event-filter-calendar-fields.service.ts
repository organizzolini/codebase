import { Injectable } from "@nestjs/common";

import { EventFilterValuesService } from "../values/event-filter-values.service";

import {
  CALENDAR_FIELD_IDS,
  CALENDAR_OPERATORS,
  DURATION_BUCKETS,
  HOURS,
  WEEKDAYS,
} from "./event-filter-fields.constants";

import type { EventFilterRule, EventPredicate } from "../../filtering.types";

/**
 * Turns a rule on a field an event's own columns give, the date, weekday,
 * hour, duration, temporality and text, into a test of an event.
 */
@Injectable()
export class EventFilterCalendarFieldsService {
  // 🏗 Dependency Injection

  constructor(private readonly valuesService: EventFilterValuesService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Keeps a test, or its opposite for the operators that negate it.
   */
  private choose(
    operator: string,
    names: Readonly<{ negative: string; positive: string }>,
    test: EventPredicate,
  ): EventPredicate | null {
    if (operator === names.positive) {
      return test;
    }

    return operator === names.negative ? (event) => !test(event) : null;
  }

  /**
   * A range of local days the event overlaps, as a test of an event.
   */
  private compileDateRule(
    operator: string,
    range: null | readonly [string, string],
  ): EventPredicate | null {
    if (range === null) {
      return null;
    }

    return this.choose(
      operator,
      {
        negative: CALENDAR_OPERATORS.notBetween,
        positive: CALENDAR_OPERATORS.between,
      },
      (event) =>
        event.endLocalDay >= range[0] && event.startLocalDay <= range[1],
    );
  }

  /**
   * The picked duration buckets, as a test of an event's whole minutes.
   */
  private compileDurationRule(
    operator: string,
    bucketValues: readonly string[],
  ): EventPredicate | null {
    const picked = DURATION_BUCKETS.filter((bucket) =>
      bucketValues.includes(bucket.value),
    );

    if (picked.length === 0) {
      return null;
    }

    return this.choose(
      operator,
      {
        negative: CALENDAR_OPERATORS.isNoneOf,
        positive: CALENDAR_OPERATORS.isAnyOf,
      },
      (event) =>
        picked.some(
          (bucket) =>
            event.durationMinutes >= bucket.minimum &&
            event.durationMinutes <= bucket.maximum,
        ),
    );
  }

  /**
   * A range of hours the event starts in, as a test of an event.
   */
  private compileHourRule(
    operator: string,
    range: null | readonly [number, number],
  ): EventPredicate | null {
    if (range === null) {
      return null;
    }

    return this.choose(
      operator,
      {
        negative: CALENDAR_OPERATORS.notBetween,
        positive: CALENDAR_OPERATORS.between,
      },
      (event) =>
        event.startLocalHour >= range[0] && event.startLocalHour <= range[1],
    );
  }

  /**
   * The picked temporalities, as a test of an event.
   */
  private compileTemporalityRule(
    operator: string,
    temporalities: readonly string[],
  ): EventPredicate | null {
    if (temporalities.length === 0) {
      return null;
    }

    return this.choose(
      operator,
      {
        negative: CALENDAR_OPERATORS.isNoneOf,
        positive: CALENDAR_OPERATORS.isAnyOf,
      },
      (event) => temporalities.includes(event.temporality),
    );
  }

  /**
   * Text found in an event's name or note, whatever its case.
   */
  private compileTextRule(
    operator: string,
    values: readonly string[],
  ): EventPredicate | null {
    const [text] = values;

    if (values.length !== 1 || text === undefined || text.trim() === "") {
      return null;
    }

    const needle = text.toLowerCase();

    return this.choose(
      operator,
      {
        negative: CALENDAR_OPERATORS.notContains,
        positive: CALENDAR_OPERATORS.contains,
      },
      (event) =>
        event.name.toLowerCase().includes(needle) ||
        event.note.toLowerCase().includes(needle),
    );
  }

  /**
   * The picked weekdays, from Sunday as 0, as a test of an event's start day.
   */
  private compileWeekdayRule(
    operator: string,
    weekdays: readonly number[],
  ): EventPredicate | null {
    if (weekdays.length === 0) {
      return null;
    }

    return this.choose(
      operator,
      {
        negative: CALENDAR_OPERATORS.isNoneOf,
        positive: CALENDAR_OPERATORS.isAnyOf,
      },
      (event) => weekdays.includes(this.readWeekday(event.startLocalDay)),
    );
  }

  /**
   * The weekday of a YYYY-MM-DD day, Sunday being 0.
   */
  private readWeekday(day: string): number {
    return new Date(`${day}T00:00:00Z`).getUTCDay();
  }

  // 🌎 Public Methods

  /**
   * A rule on a derived field as a test of an event, or none when the rule is unfinished.
   */
  public compileCalendarRule(rule: EventFilterRule): EventPredicate | null {
    const { operator, values } = rule;

    switch (rule.path.join(".")) {
      case CALENDAR_FIELD_IDS.date: {
        return this.compileDateRule(
          operator,
          this.valuesService.readDateRange(values),
        );
      }
      case CALENDAR_FIELD_IDS.duration: {
        return this.compileDurationRule(
          operator,
          this.valuesService.readTexts(values),
        );
      }
      case CALENDAR_FIELD_IDS.hour: {
        return this.compileHourRule(
          operator,
          this.valuesService.readIntegerRange(values, HOURS),
        );
      }
      case CALENDAR_FIELD_IDS.temporality: {
        return this.compileTemporalityRule(
          operator,
          this.valuesService.readTexts(values),
        );
      }
      case CALENDAR_FIELD_IDS.text: {
        return this.compileTextRule(operator, values);
      }
      case CALENDAR_FIELD_IDS.weekday: {
        return this.compileWeekdayRule(
          operator,
          this.valuesService.readIntegers(values, WEEKDAYS),
        );
      }
      default: {
        return null;
      }
    }
  }
}
