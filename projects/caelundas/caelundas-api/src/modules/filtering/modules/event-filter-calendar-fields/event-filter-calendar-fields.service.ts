import { Injectable } from "@nestjs/common";

import {
  DISCRETE_OPERATORS,
  NUMBER_OPERATORS,
  TEXT_OPERATORS,
} from "../../event-filter-rule.entities";
import { EventFilterValuesService } from "../event-filter-values/event-filter-values.service";

import {
  CALENDAR_FIELD_IDS,
  DURATION_BUCKETS,
  HOURS,
  WEEKDAYS,
} from "./event-filter-calendar-fields.constants";
import { EventFilterTimeKeysService } from "./modules/event-filter-time-keys/event-filter-time-keys.service";

import type {
  DateRange,
  EventFilterRule,
  EventPredicate,
  ParsedTimeKey,
} from "../../filtering.types";

/**
 * Turns a rule on a field an event's own columns give, or on time-period
 * tag keys, into a test of an event.
 */
@Injectable()
export class EventFilterCalendarFieldsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly eventFilterTimeKeysService: EventFilterTimeKeysService,
    private readonly eventFilterValuesService: EventFilterValuesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Keeps a test, or its opposite for the operators that negate it. */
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

  /** A range of local days the event overlaps, as a test of an event. */
  private compileDateRule(
    operator: string,
    values: readonly string[],
  ): EventPredicate | null {
    const range = this.eventFilterValuesService.readDateRange(values);

    return range === null
      ? null
      : this.choose(
          operator,
          {
            negative: NUMBER_OPERATORS.NOT_BETWEEN,
            positive: NUMBER_OPERATORS.BETWEEN,
          },
          (event) =>
            event.endLocalDay >= range[0] && event.startLocalDay <= range[1],
        );
  }

  /** The picked duration buckets, as a test of an event's whole minutes. */
  private compileDurationRule(
    operator: string,
    values: readonly string[],
  ): EventPredicate | null {
    const bucketValues = this.eventFilterValuesService.readTexts(values);
    const picked = DURATION_BUCKETS.filter((bucket) =>
      bucketValues.includes(bucket.value),
    );

    if (picked.length === 0) {
      return null;
    }

    // An open span has no duration, so no duration rule matches it, whatever its operator.
    const test = this.choose(
      operator,
      {
        negative: DISCRETE_OPERATORS.IS_NONE_OF,
        positive: DISCRETE_OPERATORS.IS_ANY_OF,
      },
      (event) =>
        picked.some(
          (bucket) =>
            event.durationMinutes !== null &&
            event.durationMinutes >= bucket.minimum &&
            event.durationMinutes <= bucket.maximum,
        ),
    );

    return test === null
      ? null
      : (event) => event.durationMinutes !== null && test(event);
  }

  /** A range of hours the event starts in, as a test of an event. */
  private compileHourRule(
    operator: string,
    values: readonly string[],
  ): EventPredicate | null {
    const range = this.eventFilterValuesService.readIntegerRange(values, HOURS);

    if (range === null) {
      return null;
    }

    // An open start has no local hour, so no hour rule matches it, whatever its operator.
    const test = this.choose(
      operator,
      {
        negative: NUMBER_OPERATORS.NOT_BETWEEN,
        positive: NUMBER_OPERATORS.BETWEEN,
      },
      (event) =>
        event.startLocalHour !== null &&
        event.startLocalHour >= range[0] &&
        event.startLocalHour <= range[1],
    );

    return test === null
      ? null
      : (event) => event.startLocalHour !== null && test(event);
  }

  /** Text found in an event's name or note, whatever its case. */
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
        negative: TEXT_OPERATORS.NOT_CONTAINS,
        positive: TEXT_OPERATORS.CONTAINS,
      },
      (event) =>
        event.name.toLowerCase().includes(needle) ||
        event.note.toLowerCase().includes(needle),
    );
  }

  /** The picked weekdays, from Sunday as 0, as a test of an event's start day. */
  private compileWeekdayRule(
    operator: string,
    values: readonly string[],
  ): EventPredicate | null {
    const weekdays = this.eventFilterValuesService.readIntegers(
      values,
      WEEKDAYS,
    );

    if (weekdays.length === 0) {
      return null;
    }

    // An open start has no weekday, so no weekday rule matches it, whatever its operator.
    const test = this.choose(
      operator,
      {
        negative: DISCRETE_OPERATORS.IS_NONE_OF,
        positive: DISCRETE_OPERATORS.IS_ANY_OF,
      },
      (event) =>
        weekdays.includes(
          new Date(`${event.startLocalDay}T00:00:00Z`).getUTCDay(),
        ),
    );

    return test === null
      ? null
      : (event) => event.start !== null && test(event);
  }

  // 🌎 Public Methods

  /** A rule on a derived field as a test of an event, or none when the rule is unfinished. */
  public compileCalendarRule(rule: EventFilterRule): EventPredicate | null {
    const { operator, values } = rule;
    const fieldId = rule.path.join(".");

    if (this.eventFilterTimeKeysService.isTimePeriod(fieldId)) {
      const compiled = this.eventFilterTimeKeysService.compileTimeRule(
        operator,
        values,
      );

      if (compiled !== null) {
        return compiled;
      }
    }

    const compilers: Partial<
      Record<
        string,
        (op: string, list: readonly string[]) => EventPredicate | null
      >
    > = {
      [CALENDAR_FIELD_IDS.date]: (op, list) => this.compileDateRule(op, list),
      [CALENDAR_FIELD_IDS.duration]: (op, list) =>
        this.compileDurationRule(op, list),
      [CALENDAR_FIELD_IDS.hour]: (op, list) => this.compileHourRule(op, list),
      [CALENDAR_FIELD_IDS.text]: (op, list) => this.compileTextRule(op, list),
      [CALENDAR_FIELD_IDS.weekday]: (op, list) =>
        this.compileWeekdayRule(op, list),
    };

    return compilers[fieldId]?.(operator, values) ?? null;
  }

  /** Turns one time key or bare time period id into a test of an event, or null. */
  public compileTimeKey(key: string): EventPredicate | null {
    return this.eventFilterTimeKeysService.compileTimeKey(key);
  }

  /** Parses a time key (`<period>_<value>`, `end_<period>_<value>`, `during_<period>_<value>`), or null. */
  public parseTimeKey(key: string): null | ParsedTimeKey {
    return this.eventFilterTimeKeysService.parseTimeKey(key);
  }

  /** The bounding local days of a positive time-key rule, or null when it does not bound dates. */
  public readTimeKeyDateRange(
    rule: EventFilterRule,
    duringOnly = false,
  ): DateRange | null {
    return this.eventFilterTimeKeysService.readTimeKeyDateRange(
      rule,
      duringOnly,
    );
  }
}
