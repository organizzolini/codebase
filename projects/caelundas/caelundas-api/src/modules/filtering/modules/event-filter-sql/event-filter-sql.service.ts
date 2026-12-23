import { Injectable } from "@nestjs/common";

import {
  DISCRETE_OPERATORS,
  NUMBER_OPERATORS,
  TEXT_OPERATORS,
} from "../../event-filter-rule.entities";
import {
  CALENDAR_FIELD_IDS,
  DURATION_BUCKETS,
  HOURS,
  TAG_FIELD_PREFIX,
  WEEKDAYS,
} from "../event-filter-calendar-fields/event-filter-calendar-fields.constants";
import { EventFilterTimeKeysService } from "../event-filter-calendar-fields/modules/event-filter-time-keys/event-filter-time-keys.service";
import { EventFilterNumbersService } from "../event-filter-numbers/event-filter-numbers.service";
import { EventFilterValuesService } from "../event-filter-values/event-filter-values.service";

import {
  COMPARISON_OPERATORS_SQL,
  DURATION_SQL,
  END_HOUR_SQL,
} from "./event-filter-sql.constants";

import type {
  EventFilterGroup,
  EventFilterRule,
  FilterScope,
  ParsedTimeKey,
} from "../../filtering.types";

/**
 * Compiles a filter to a condition on `calendar_events e` in the analytical
 * tables, keeping the events a filter asks for.
 */
@Injectable()
export class EventFilterSqlService {
  // 🏗 Dependency Injection

  constructor(
    private readonly eventFilterNumbersService: EventFilterNumbersService,
    private readonly eventFilterTimeKeysService: EventFilterTimeKeysService,
    private readonly eventFilterValuesService: EventFilterValuesService,
  ) {}

  // 🔐 Private Fields

  private readonly discreteOperators = new Set<string>(
    Object.values(DISCRETE_OPERATORS),
  );

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Binds a value to the next placeholder, cast to its type. */
  private bind(parameters: unknown[], value: unknown, type: string): string {
    return `$${String(parameters.push(value))}::${type}`;
  }

  /** A date, hour, weekday, duration or text rule, or none when unfinished. */
  private compileCalendarRule(
    rule: EventFilterRule,
    parameters: unknown[],
  ): null | string {
    const { operator, values } = rule;
    switch (rule.path.join(".")) {
      case CALENDAR_FIELD_IDS.date: {
        return this.compileDateRule(operator, values, parameters);
      }
      case CALENDAR_FIELD_IDS.duration: {
        return this.compileDurationRule(operator, values, parameters);
      }
      case CALENDAR_FIELD_IDS.hour: {
        return this.compileHourRule(operator, values, parameters);
      }
      case CALENDAR_FIELD_IDS.text: {
        return this.compileTextRule(operator, values, parameters);
      }
      case CALENDAR_FIELD_IDS.weekday: {
        return this.compileWeekdayRule(operator, values, parameters);
      }
      default: {
        return null;
      }
    }
  }

  /** A range of local days the event overlaps. */
  private compileDateRule(
    operator: string,
    values: readonly string[],
    parameters: unknown[],
  ): null | string {
    const range = this.eventFilterValuesService.readDateRange(values);
    const negated = this.readNegation(operator, {
      negative: NUMBER_OPERATORS.NOT_BETWEEN,
      positive: NUMBER_OPERATORS.BETWEEN,
    });

    if (range === null || negated === null) {
      return null;
    }

    // As text: a rule may name an impossible day, which a date cast rejects.
    const first = this.bind(parameters, range[0], "text");
    const last = this.bind(parameters, range[1], "text");

    return this.negate(
      `(e.end_local_day::text >= ${first} and e.start_local_day::text <= ${last})`,
      negated,
    );
  }

  /** The picked duration buckets. */
  private compileDurationRule(
    operator: string,
    values: readonly string[],
    parameters: unknown[],
  ): null | string {
    const texts = this.eventFilterValuesService.readTexts(values);
    const picked = DURATION_BUCKETS.filter(({ value }) =>
      texts.includes(value),
    );
    const negated = this.readNegation(operator, {
      negative: DISCRETE_OPERATORS.IS_NONE_OF,
      positive: DISCRETE_OPERATORS.IS_ANY_OF,
    });

    if (picked.length === 0 || negated === null) {
      return null;
    }

    const tests = picked.map((bucket) => this.toBucket(bucket, parameters));

    return this.negate(this.join(tests, "or"), negated);
  }

  /** Joins a group's conditions under its combinator; none when it holds none. */
  private compileGroup(
    group: EventFilterGroup,
    scope: FilterScope,
    parameters: unknown[],
  ): null | string {
    const parts: string[] = [];

    // Loops rather than mapping callbacks, which would count as one more
    // frame on every nested group's call stack.
    for (const rule of group.rules) {
      const part = this.compileRule(rule, scope, parameters);

      if (part !== null) {
        parts.push(part);
      }
    }

    for (const child of group.groups) {
      const part = this.compileGroup(child, scope, parameters);

      if (part !== null) {
        parts.push(part);
      }
    }

    return parts.length === 0 ? null : this.join(parts, group.combinator);
  }

  /** A range of hours the event starts in. */
  private compileHourRule(
    operator: string,
    values: readonly string[],
    parameters: unknown[],
  ): null | string {
    const range = this.eventFilterValuesService.readIntegerRange(values, HOURS);
    const negated = this.readNegation(operator, {
      negative: NUMBER_OPERATORS.NOT_BETWEEN,
      positive: NUMBER_OPERATORS.BETWEEN,
    });

    if (range === null || negated === null) {
      return null;
    }

    const first = this.bind(parameters, range[0], "integer");
    const last = this.bind(parameters, range[1], "integer");

    return this.negate(
      `(e.start_local_hour between ${first} and ${last})`,
      negated,
    );
  }

  /** A rule comparing the hour or the duration in minutes with a number. */
  private compileNumberRule(
    rule: EventFilterRule,
    parameters: unknown[],
  ): null | string {
    const condition =
      this.eventFilterNumbersService.compileNumberCondition(rule);

    if (condition === null) {
      return null;
    }

    const column =
      rule.path.join(".") === CALENDAR_FIELD_IDS.hour
        ? "e.start_local_hour"
        : DURATION_SQL;
    const [first, second] = condition.operands;
    const operand = this.bind(parameters, first, "double precision");
    // `neq` and `not_between` compare as their opposites, then negate.
    const comparison =
      second === undefined
        ? `${column} ${String(COMPARISON_OPERATORS_SQL[rule.operator])} ${operand}`
        : `${column} between ${operand} and ${this.bind(parameters, second, "double precision")}`;

    return this.negate(comparison, condition.negated);
  }

  /** Compiles one rule by its field, flipping it when the rule is negated. */
  private compileRule(
    rule: EventFilterRule,
    scope: FilterScope,
    parameters: unknown[],
  ): null | string {
    const fieldId = rule.path.join(".");
    let compiled: null | string;

    if (fieldId.startsWith(TAG_FIELD_PREFIX) || fieldId === "") {
      compiled =
        fieldId.startsWith(TAG_FIELD_PREFIX) &&
        this.eventFilterNumbersService.isNumberOperator(rule.operator)
          ? this.compileTagNumberRule(rule, scope, parameters)
          : this.compileTagRule(rule, parameters, scope);
    } else if (
      this.eventFilterNumbersService.isCalendarNumberRule(
        fieldId,
        rule.operator,
      )
    ) {
      compiled = this.compileNumberRule(rule, parameters);
    } else {
      // A time period's keys first; any other rule is read by its field.
      compiled =
        (this.eventFilterTimeKeysService.isTimePeriod(fieldId)
          ? this.compileTagRule(rule, parameters)
          : null) ?? this.compileCalendarRule(rule, parameters);
    }

    return compiled === null ? null : this.negate(compiled, rule.negated);
  }

  /** Some tag the event carries beneath the root has a number meeting it. */
  private compileTagNumberRule(
    rule: EventFilterRule,
    { index, window }: FilterScope,
    parameters: unknown[],
  ): null | string {
    const condition =
      this.eventFilterNumbersService.compileNumberCondition(rule);

    if (condition === null) {
      return null;
    }

    const ids = this.eventFilterNumbersService.listTagNumberIds(
      rule.path.join(".").slice(TAG_FIELD_PREFIX.length),
      condition,
      index,
    );

    return this.negate(
      this.toTagged(ids, parameters, window),
      condition.negated,
    );
  }

  /**
   * One flat union of time keys and tag keys, or its opposite. Without a tag scope the keys
   * are a time period's, and the rule is none unless one of them is valid.
   */
  private compileTagRule(
    rule: EventFilterRule,
    parameters: unknown[],
    scope?: FilterScope,
  ): null | string {
    const { operator } = rule;
    const keys = this.eventFilterValuesService.readTexts(rule.values);

    if (
      keys.length === 0 ||
      !this.discreteOperators.has(operator) ||
      (scope === undefined && !keys.some((key) => this.isTimeKey(key)))
    ) {
      return null;
    }

    return this.negate(
      this.join(this.toKeyTests(keys, parameters, scope), "or"),
      operator === DISCRETE_OPERATORS.IS_NONE_OF,
    );
  }

  /** Text found in an event's name or note, whatever its case. */
  private compileTextRule(
    operator: string,
    values: readonly string[],
    parameters: unknown[],
  ): null | string {
    const [text] = values;
    const negated = this.readNegation(operator, {
      negative: TEXT_OPERATORS.NOT_CONTAINS,
      positive: TEXT_OPERATORS.CONTAINS,
    });

    if (values.length !== 1 || !text?.trim() || negated === null) {
      return null;
    }

    const needle = this.bind(parameters, text.toLowerCase(), "text");

    return this.negate(
      `(strpos(lower(e.name), ${needle}) > 0 or strpos(lower(e.note), ${needle}) > 0)`,
      negated,
    );
  }

  /** The picked weekdays of the start day, from Sunday as 0. */
  private compileWeekdayRule(
    operator: string,
    values: readonly string[],
    parameters: unknown[],
  ): null | string {
    const weekdays = this.eventFilterValuesService.readIntegers(
      values,
      WEEKDAYS,
    );
    const negated = this.readNegation(operator, {
      negative: DISCRETE_OPERATORS.IS_NONE_OF,
      positive: DISCRETE_OPERATORS.IS_ANY_OF,
    });

    if (weekdays.length === 0 || negated === null) {
      return null;
    }

    const tests = weekdays.map(
      (day) =>
        `extract(dow from e.start_local_day) = ${this.bind(parameters, day, "integer")}`,
    );

    return this.negate(this.join(tests, "or"), negated);
  }

  /** Whether a key names a time period or a time value rather than a tag. */
  private isTimeKey(key: string): boolean {
    return (
      this.eventFilterTimeKeysService.isTimePeriod(key) ||
      this.eventFilterTimeKeysService.parseTimeKey(key) !== null
    );
  }

  /** Conditions under one combinator, parenthesized when there are several. */
  private join(conditions: readonly string[], combinator: string): string {
    const joined = conditions.join(` ${combinator} `);

    return conditions.length === 1 ? joined : `(${joined})`;
  }

  /** The condition, or its opposite, which keeps an open edge's missing hour. */
  private negate(condition: string, negated: boolean): string {
    return negated ? `(${condition}) is not true` : condition;
  }

  /** Whether the operator negates its rule; null for an operator it lacks. */
  private readNegation(
    operator: string,
    names: Readonly<{ negative: string; positive: string }>,
  ): boolean | null {
    if (operator === names.positive) {
      return false;
    }

    return operator === names.negative ? true : null;
  }

  /** The event's whole minutes within a duration bucket. */
  private toBucket(
    bucket: Readonly<{ maximum: number; minimum: number }>,
    parameters: unknown[],
  ): string {
    const minimum = this.bind(parameters, bucket.minimum, "double precision");
    const maximum = this.bind(parameters, bucket.maximum, "double precision");

    return `${DURATION_SQL} between ${minimum} and ${maximum}`;
  }

  /** One test for a rule's tag keys together, then one per time key. */
  private toKeyTests(
    keys: readonly string[],
    parameters: unknown[],
    scope?: FilterScope,
  ): string[] {
    const tagKeys: string[] = [];
    const timeKeys: string[] = [];
    const tests: string[] = [];

    // A loop rather than a callback keeps the call stack shallow.
    for (const key of keys) {
      (this.isTimeKey(key) ? timeKeys : tagKeys).push(key);
    }

    // All tags at once: each call scans the tag links.
    if (tagKeys.length > 0) {
      const ids = tagKeys.flatMap((key) => scope?.index.idByKey.get(key) ?? []);
      tests.push(this.toTagged(ids, parameters, scope?.window));
    }

    for (const key of timeKeys) {
      tests.push(this.toTimeKey(key, parameters));
    }

    return tests;
  }

  /**
   * The event carries one of the tags, or one beneath it. A window bounds
   * the links scanned to its events' starts.
   */
  private toTagged(
    ids: readonly string[],
    parameters: unknown[],
    window?: string,
  ): string {
    if (ids.length === 0) {
      return "false";
    }

    // Not `in (...)`: Postgres reads that as an array, which loses the types.
    const picked = ids.map(
      (id) => `t.ancestor_id = ${this.bind(parameters, id, "uuid")}`,
    );

    const conditions =
      window === undefined
        ? []
        : [
            `l.start >= (select min(b.start) from calendar_events b where ${window})`,
            `l.start <= (select max(b.start) from calendar_events b where ${window})`,
          ];
    conditions.push(this.join(picked, "or"));

    return `e.id in (select l.calendar_event_id from calendar_event_tags l join tag_trees t on t.descendant_id = l.tag_id where ${conditions.join(" and ")})`;
  }

  /** A time key as a condition; a bare period id keeps every event. */
  private toTimeKey(key: string, parameters: unknown[]): string {
    const parsed: null | ParsedTimeKey =
      this.eventFilterTimeKeysService.isTimePeriod(key)
        ? null
        : this.eventFilterTimeKeysService.parseTimeKey(key);

    if (parsed === null) {
      return "true";
    }

    if (parsed.period === "duration") {
      // A parsed bucket is always one of the buckets, so this joins one.
      return this.join(
        DURATION_BUCKETS.filter(({ value }) => value === parsed.bucket).map(
          (bucket) => this.toBucket(bucket, parameters),
        ),
        "or",
      );
    }

    const edge = parsed.edge === "end" ? "end" : "start";

    if (parsed.period === "hour") {
      const column = edge === "end" ? END_HOUR_SQL : "e.start_local_hour";

      return `${column} = ${this.bind(parameters, parsed.value, "integer")}`;
    }

    if (parsed.period === "weekday") {
      return `extract(dow from e.${edge}_local_day) = ${this.bind(parameters, parsed.value, "integer")}`;
    }

    const first = this.bind(parameters, parsed.range[0], "date");
    const last = this.bind(parameters, parsed.range[1], "date");

    return parsed.edge === "during"
      ? `(e.end_local_day >= ${first} and e.start_local_day <= ${last})`
      : `(e.${edge}_local_day between ${first} and ${last})`;
  }

  // 🌎 Public Methods

  /**
   * The filter as a condition, pushing its values onto `parameters`; null when
   * it keeps every event. AND it with the scope's window.
   */
  public compile(
    filter: EventFilterGroup | null | undefined,
    scope: FilterScope,
    parameters: unknown[],
  ): null | string {
    return filter === null || filter === undefined
      ? null
      : this.compileGroup(filter, scope, parameters);
  }
}
