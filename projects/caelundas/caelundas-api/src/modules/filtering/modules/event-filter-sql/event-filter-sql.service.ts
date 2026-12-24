import { BadRequestException, Injectable } from "@nestjs/common";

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
  NumberCondition,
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

  private readonly calendarFields = new Set<string>(
    Object.values(CALENDAR_FIELD_IDS),
  );

  private readonly discreteOperators = new Set<string>(
    Object.values(DISCRETE_OPERATORS),
  );

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Binds a value to the next placeholder, cast to its type. */
  private bind(parameters: unknown[], value: unknown, type: string): string {
    return `$${String(parameters.push(value))}::${type}`;
  }

  /** A date, hour, weekday, duration or text rule. */
  private compileCalendarRule(
    rule: EventFilterRule,
    parameters: unknown[],
  ): string {
    switch (rule.path.join(".")) {
      case CALENDAR_FIELD_IDS.date: {
        return this.compileDateRule(rule, parameters);
      }
      case CALENDAR_FIELD_IDS.duration: {
        return this.compileDurationRule(rule, parameters);
      }
      case CALENDAR_FIELD_IDS.hour: {
        return this.compileHourRule(rule, parameters);
      }
      case CALENDAR_FIELD_IDS.text: {
        return this.compileTextRule(rule, parameters);
      }
      case CALENDAR_FIELD_IDS.weekday: {
        return this.compileWeekdayRule(rule, parameters);
      }
      default: {
        throw this.refuse(rule, "names no field that takes this operator");
      }
    }
  }

  /** A range of local days the event overlaps, as dates so files prune. */
  private compileDateRule(
    rule: EventFilterRule,
    parameters: unknown[],
  ): string {
    const range = this.eventFilterValuesService.readDateRange(rule.values);
    const negated = this.readNegation(rule.operator, {
      negative: NUMBER_OPERATORS.NOT_BETWEEN,
      positive: NUMBER_OPERATORS.BETWEEN,
    });

    if (range === null || negated === null) {
      throw this.refuse(
        rule,
        "takes between or not_between over two YYYY-MM-DD days in order",
      );
    }

    const [type, cast] = this.eventFilterValuesService.areCalendarDays(range)
      ? ["date", ""]
      : ["text", "::text"];
    const [first, last] = range.map((day) => this.bind(parameters, day, type));

    return this.negate(
      `(e.end_local_day${cast} >= ${first} and e.start_local_day${cast} <= ${last})`,
      negated,
    );
  }

  /** The picked duration buckets. */
  private compileDurationRule(
    rule: EventFilterRule,
    parameters: unknown[],
  ): string {
    const picked = DURATION_BUCKETS.filter(({ value }) =>
      rule.values.includes(value),
    );
    const negated = this.readNegation(rule.operator, {
      negative: DISCRETE_OPERATORS.IS_NONE_OF,
      positive: DISCRETE_OPERATORS.IS_ANY_OF,
    });
    const known: ReadonlySet<string> = new Set(
      DURATION_BUCKETS.map(({ value }) => value),
    );

    if (
      picked.length === 0 ||
      negated === null ||
      !rule.values.every((value) => known.has(value))
    ) {
      throw this.refuse(
        rule,
        `takes is_any_of or is_none_of over ${[...known].join(", ")}`,
      );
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

    // Loops, as a mapping callback adds a frame on every nested group.
    for (const rule of group.rules) {
      parts.push(this.compileRule(rule, scope, parameters));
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
    rule: EventFilterRule,
    parameters: unknown[],
  ): string {
    const range = this.eventFilterValuesService.readIntegerRange(
      rule.values,
      HOURS,
    );
    const negated = this.readNegation(rule.operator, {
      negative: NUMBER_OPERATORS.NOT_BETWEEN,
      positive: NUMBER_OPERATORS.BETWEEN,
    });

    if (range === null || negated === null) {
      throw this.refuse(
        rule,
        "takes a comparison, or between or not_between over two whole hours from 0 to 23 in order",
      );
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
  ): string {
    const condition = this.readNumberCondition(rule);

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
  ): string {
    const fieldId = rule.path.join(".");
    let compiled: string;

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
    } else if (
      // Hour, weekday and duration are both: time keys, else the field's own.
      this.eventFilterTimeKeysService.isTimePeriod(fieldId) &&
      (!this.calendarFields.has(fieldId) ||
        rule.values.some((value) => this.isTimeKey(value)))
    ) {
      compiled = this.compileTagRule(rule, parameters);
    } else {
      compiled = this.compileCalendarRule(rule, parameters);
    }

    return this.negate(compiled, rule.negated);
  }

  /** Some tag the event carries beneath the root has a number meeting it. */
  private compileTagNumberRule(
    rule: EventFilterRule,
    { index, window }: FilterScope,
    parameters: unknown[],
  ): string {
    const condition = this.readNumberCondition(rule);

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
   * are a time period's, and every one must be a time key.
   */
  private compileTagRule(
    rule: EventFilterRule,
    parameters: unknown[],
    scope?: FilterScope,
  ): string {
    const { operator } = rule;
    const keys = this.eventFilterValuesService.readTexts(rule.values);

    if (
      keys.length === 0 ||
      rule.values.includes("") ||
      !this.discreteOperators.has(operator) ||
      (scope === undefined && !keys.every((key) => this.isTimeKey(key)))
    ) {
      throw this.refuse(
        rule,
        `takes is_any_of or is_none_of over ${scope === undefined ? "time keys" : "tag or time keys"}`,
      );
    }

    return this.negate(
      this.join(this.toKeyTests(keys, parameters, scope), "or"),
      operator === DISCRETE_OPERATORS.IS_NONE_OF,
    );
  }

  /** Text found in an event's name or note, whatever its case. */
  private compileTextRule(
    rule: EventFilterRule,
    parameters: unknown[],
  ): string {
    const [text] = rule.values;
    const negated = this.readNegation(rule.operator, {
      negative: TEXT_OPERATORS.NOT_CONTAINS,
      positive: TEXT_OPERATORS.CONTAINS,
    });

    if (rule.values.length !== 1 || !text?.trim() || negated === null) {
      throw this.refuse(
        rule,
        "takes contains or not_contains over one text that is not blank",
      );
    }

    const needle = this.bind(parameters, text.toLowerCase(), "text");

    return this.negate(
      `(strpos(lower(e.name), ${needle}) > 0 or strpos(lower(e.note), ${needle}) > 0)`,
      negated,
    );
  }

  /** The picked weekdays of the start day, from Sunday as 0. */
  private compileWeekdayRule(
    rule: EventFilterRule,
    parameters: unknown[],
  ): string {
    const weekdays = this.eventFilterValuesService.readIntegers(
      rule.values,
      WEEKDAYS,
    );
    const negated = this.readNegation(rule.operator, {
      negative: DISCRETE_OPERATORS.IS_NONE_OF,
      positive: DISCRETE_OPERATORS.IS_ANY_OF,
    });

    if (!weekdays?.length || negated === null) {
      throw this.refuse(
        rule,
        "takes is_any_of or is_none_of over weekdays from 0, Sunday, to 6",
      );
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

  /** The number comparison a rule names, else a refusal. */
  private readNumberCondition(rule: EventFilterRule): NumberCondition {
    const condition =
      this.eventFilterNumbersService.compileNumberCondition(rule);

    if (condition === null) {
      throw this.refuse(
        rule,
        "takes one number, or two in order for between and not_between",
      );
    }

    return condition;
  }

  /** Why a rule cannot be read, naming it: nothing is left out of a query. */
  private refuse(
    { operator, path, values }: EventFilterRule,
    expected: string,
  ): BadRequestException {
    return new BadRequestException(
      `Bad filter rule "${path.join(".")} ${operator} ${JSON.stringify(values)}": it ${expected}.`,
    );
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
