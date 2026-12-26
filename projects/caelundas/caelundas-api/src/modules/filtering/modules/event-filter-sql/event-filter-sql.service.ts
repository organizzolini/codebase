import { Injectable } from "@nestjs/common";

import {
  DISCRETE_OPERATORS,
  NUMBER_OPERATORS,
  TEXT_OPERATORS,
} from "../../event-filter-rule.entities";
import {
  ATTRIBUTE_FIELD_PREFIX,
  CALENDAR_FIELD_IDS,
  HOURS,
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
import { EventFilterConditionsService } from "./modules/event-filter-conditions/event-filter-conditions.service";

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
    private readonly conditionsService: EventFilterConditionsService,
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

  /** A rule on an attribute root, comparing its attributes' numbers or picking them; or on any key. */
  private compileAttributeFieldRule(
    rule: EventFilterRule,
    scope: FilterScope,
    parameters: unknown[],
  ): string {
    return rule.path.join(".").startsWith(ATTRIBUTE_FIELD_PREFIX) &&
      this.eventFilterNumbersService.isNumberOperator(rule.operator)
      ? this.compileAttributeNumberRule(rule, scope, parameters)
      : this.compileAttributeRule(rule, parameters, scope);
  }

  /** Some attribute the event carries beneath the root has a number meeting it. */
  private compileAttributeNumberRule(
    rule: EventFilterRule,
    { index, window }: FilterScope,
    parameters: unknown[],
  ): string {
    const condition = this.readNumberCondition(rule);
    const ids = this.eventFilterNumbersService.listAttributeNumberIds(
      rule.path.join(".").slice(ATTRIBUTE_FIELD_PREFIX.length),
      condition,
      index,
    );

    return this.conditionsService.negate(
      this.toAttributed(ids, parameters, window),
      condition.negated,
    );
  }

  /**
   * One flat union of time keys and attribute keys, or its opposite. Without an attribute scope the keys
   * are a time period's, and every one must be a time key.
   */
  private compileAttributeRule(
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
      throw this.conditionsService.toRefusal(
        rule,
        `takes is_any_of or is_none_of over ${scope === undefined ? "time keys" : "attribute or time keys"}`,
      );
    }

    return this.conditionsService.negate(
      this.conditionsService.join(
        this.toKeyTests(keys, parameters, scope),
        "or",
      ),
      operator === DISCRETE_OPERATORS.IS_NONE_OF,
    );
  }

  /** A date, hour, weekday or text rule. */
  private compileCalendarRule(
    rule: EventFilterRule,
    parameters: unknown[],
  ): string {
    switch (rule.path.join(".")) {
      case CALENDAR_FIELD_IDS.date: {
        return this.compileDateRule(rule, parameters);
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
        throw this.conditionsService.toRefusal(
          rule,
          "names no field that takes this operator",
        );
      }
    }
  }

  /** A range of local days the event overlaps, as dates so files prune. */
  private compileDateRule(
    rule: EventFilterRule,
    parameters: unknown[],
  ): string {
    const range = this.eventFilterValuesService.readDateRange(rule.values);
    const negated = this.conditionsService.readNegation(rule.operator, {
      negative: NUMBER_OPERATORS.NOT_BETWEEN,
      positive: NUMBER_OPERATORS.BETWEEN,
    });

    if (range === null || negated === null) {
      throw this.conditionsService.toRefusal(
        rule,
        "takes between or not_between over two YYYY-MM-DD days in order",
      );
    }

    const [type, cast] = this.eventFilterValuesService.areCalendarDays(range)
      ? ["date", ""]
      : ["text", "::text"];
    const [first, last] = range.map((day) =>
      this.conditionsService.bind(parameters, day, type),
    );

    return this.conditionsService.negate(
      `(e.end_local_day${cast} >= ${first} and e.start_local_day${cast} <= ${last})`,
      negated,
    );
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

    return parts.length === 0
      ? null
      : this.conditionsService.join(parts, group.combinator);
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
    const negated = this.conditionsService.readNegation(rule.operator, {
      negative: NUMBER_OPERATORS.NOT_BETWEEN,
      positive: NUMBER_OPERATORS.BETWEEN,
    });

    if (range === null || negated === null) {
      throw this.conditionsService.toRefusal(
        rule,
        "takes a comparison, or between or not_between over two whole hours from 0 to 23 in order",
      );
    }

    const first = this.conditionsService.bind(parameters, range[0], "integer");
    const last = this.conditionsService.bind(parameters, range[1], "integer");

    return this.conditionsService.negate(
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
    const operand = this.conditionsService.bind(
      parameters,
      first,
      "double precision",
    );
    // `neq` and `not_between` compare as their opposites, then negate.
    const comparison =
      second === undefined
        ? `${column} ${String(COMPARISON_OPERATORS_SQL[rule.operator])} ${operand}`
        : `${column} between ${operand} and ${this.conditionsService.bind(parameters, second, "double precision")}`;

    return this.conditionsService.negate(comparison, condition.negated);
  }

  /** Compiles one rule by its field, flipping it when the rule is negated. */
  private compileRule(
    rule: EventFilterRule,
    scope: FilterScope,
    parameters: unknown[],
  ): string {
    const fieldId = rule.path.join(".");
    let compiled: string;

    if (fieldId.startsWith(ATTRIBUTE_FIELD_PREFIX) || fieldId === "") {
      compiled = this.compileAttributeFieldRule(rule, scope, parameters);
    } else if (
      this.eventFilterNumbersService.isCalendarNumberRule(
        fieldId,
        rule.operator,
      )
    ) {
      compiled = this.compileNumberRule(rule, parameters);
    } else if (
      // Hour and weekday are both: time keys, else the field's own.
      this.eventFilterTimeKeysService.isTimePeriod(fieldId) &&
      (!this.calendarFields.has(fieldId) ||
        rule.values.some((value) => this.isTimeKey(value)))
    ) {
      compiled = this.compileAttributeRule(rule, parameters);
    } else {
      compiled = this.compileCalendarRule(rule, parameters);
    }

    return this.conditionsService.negate(compiled, rule.negated);
  }

  /** Text found in an event's name or note, whatever its case. */
  private compileTextRule(
    rule: EventFilterRule,
    parameters: unknown[],
  ): string {
    const [text] = rule.values;
    const negated = this.conditionsService.readNegation(rule.operator, {
      negative: TEXT_OPERATORS.NOT_CONTAINS,
      positive: TEXT_OPERATORS.CONTAINS,
    });

    if (rule.values.length !== 1 || !text?.trim() || negated === null) {
      throw this.conditionsService.toRefusal(
        rule,
        "takes contains or not_contains over one text that is not blank",
      );
    }

    const needle = this.conditionsService.bind(
      parameters,
      text.toLowerCase(),
      "text",
    );

    return this.conditionsService.negate(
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
    const negated = this.conditionsService.readNegation(rule.operator, {
      negative: DISCRETE_OPERATORS.IS_NONE_OF,
      positive: DISCRETE_OPERATORS.IS_ANY_OF,
    });

    if (!weekdays?.length || negated === null) {
      throw this.conditionsService.toRefusal(
        rule,
        "takes is_any_of or is_none_of over weekdays from 0, Sunday, to 6",
      );
    }

    const tests = weekdays.map(
      (day) =>
        `extract(dow from e.start_local_day) = ${this.conditionsService.bind(parameters, day, "integer")}`,
    );

    return this.conditionsService.negate(
      this.conditionsService.join(tests, "or"),
      negated,
    );
  }

  /** Whether a key names a time period or a time value rather than an attribute. */
  private isTimeKey(key: string): boolean {
    return (
      this.eventFilterTimeKeysService.isTimePeriod(key) ||
      this.eventFilterTimeKeysService.parseTimeKey(key) !== null
    );
  }

  /** The number comparison a rule names, else a refusal. */
  private readNumberCondition(rule: EventFilterRule): NumberCondition {
    const condition =
      this.eventFilterNumbersService.compileNumberCondition(rule);

    if (condition === null) {
      throw this.conditionsService.toRefusal(
        rule,
        "takes one number, or two in order for between and not_between",
      );
    }

    return condition;
  }

  /**
   * The event carries one of the attributes, or one beneath it. A window bounds
   * the links scanned to its events' starts.
   */
  private toAttributed(
    ids: readonly string[],
    parameters: unknown[],
    window?: string,
  ): string {
    if (ids.length === 0) {
      return "false";
    }

    // Not `in (...)`: Postgres reads that as an array, which loses the types.
    const picked = ids.map(
      (id) =>
        `t.ancestor_id = ${this.conditionsService.bind(parameters, id, "uuid")}`,
    );

    const conditions =
      window === undefined
        ? []
        : [
            `l.start >= (select min(b.start) from calendar_events b where ${window})`,
            `l.start <= (select max(b.start) from calendar_events b where ${window})`,
          ];
    conditions.push(this.conditionsService.join(picked, "or"));

    return `e.id in (select l.calendar_event_id from calendar_event_attributes l join attribute_trees t on t.descendant_id = l.attribute_id where ${conditions.join(" and ")})`;
  }

  /** One test for a rule's attribute keys together, then one per time key. */
  private toKeyTests(
    keys: readonly string[],
    parameters: unknown[],
    scope?: FilterScope,
  ): string[] {
    const attributeKeys: string[] = [];
    const timeKeys: string[] = [];
    const tests: string[] = [];

    // A loop rather than a callback keeps the call stack shallow.
    for (const key of keys) {
      (this.isTimeKey(key) ? timeKeys : attributeKeys).push(key);
    }

    // All attributes at once: each call scans the attribute links.
    if (attributeKeys.length > 0) {
      const ids = attributeKeys.flatMap(
        (key) => scope?.index.idByKey.get(key) ?? [],
      );
      tests.push(this.toAttributed(ids, parameters, scope?.window));
    }

    for (const key of timeKeys) {
      tests.push(this.toTimeKey(key, parameters));
    }

    return tests;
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

    const { edge } = parsed;

    if (parsed.period === "hour") {
      const column = edge === "end" ? END_HOUR_SQL : "e.start_local_hour";

      return `${column} = ${this.conditionsService.bind(parameters, parsed.value, "integer")}`;
    }

    if (parsed.period === "weekday") {
      return `extract(dow from e.${edge}_local_day) = ${this.conditionsService.bind(parameters, parsed.value, "integer")}`;
    }

    const first = this.conditionsService.bind(
      parameters,
      parsed.range[0],
      "date",
    );
    const last = this.conditionsService.bind(
      parameters,
      parsed.range[1],
      "date",
    );

    return `(e.${edge}_local_day between ${first} and ${last})`;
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
