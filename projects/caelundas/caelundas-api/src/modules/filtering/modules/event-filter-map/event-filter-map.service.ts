import { BadRequestException, Injectable } from "@nestjs/common";

import { TRAILING_NUMBER_PATTERN } from "../../../attributes/attributes.constants";
import {
  CALENDAR_FIELDS,
  COMPARISONS,
  DURATION_SQL,
  END_HOUR_SQL,
  NUMBER_PATTERN,
  OPEN_DAYS,
  TIME_PERIOD_IDS,
  toAttributeLinksSql,
  WEEKDAYS,
} from "../../filtering.constants";
import { EventFilterTimeKeysService } from "../event-filter-time-keys/event-filter-time-keys.service";
import { EventFilterValuesService } from "../event-filter-values/event-filter-values.service";

import type {
  AttributeIndex,
  AttributeNode,
} from "../../../attributes/attributes.types";
import type { AttributeSource } from "./event-filter-map.types";
import type {
  QuerySqlBinder,
  QuerySqlCondition,
  QuerySqlMap,
} from "@codebase/persistence";

/**
 * Says how each field of a calendar filter is stored, for the shared query
 * builder: attributes by their links, and the rest from the event's columns.
 */
@Injectable()
export class EventFilterMapService {
  // 🏗 Dependency Injection

  constructor(
    private readonly eventFilterTimeKeysService: EventFilterTimeKeysService,
    private readonly eventFilterValuesService: EventFilterValuesService,
  ) {}

  // 🔐 Private Fields

  private readonly timePeriods = new Set<string>(TIME_PERIOD_IDS);

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Some value of the attribute, or itself, but none of the keys. */
  private compileAny(
    condition: QuerySqlCondition,
    attributes: AttributeSource & { nodes: readonly AttributeNode[] },
    binder: QuerySqlBinder,
  ): string {
    const { values } = condition;
    const keys = attributes.nodes.map(({ key }) => key);

    // Dropped unsaid, a foreign exception would hide less than asked.
    if (!values.every((value) => keys.includes(value))) {
      throw this.refuse(condition, "takes its own values as exceptions");
    }

    const held = this.compileCarried(keys, attributes, binder);

    return values.length === 0
      ? held
      : `(${held} and not ${this.compileCarried(values, attributes, binder)})`;
  }

  /**
   * An attribute's links: `is` carries any of the keys, `all-of` each, and
   * `any` some value of the attribute but none of the keys.
   */
  private compileAttribute(
    condition: QuerySqlCondition,
    attributes: AttributeSource,
    binder: QuerySqlBinder,
  ): string {
    const { index } = attributes;
    const id = index.idByKey.get(condition.field);

    if (id === undefined) {
      throw new BadRequestException(`Unknown attribute "${condition.field}".`);
    }

    const nodes = [id, ...(index.children.get(id) ?? [])].flatMap(
      (nodeId) => index.nodes.get(nodeId) ?? [],
    );
    const { operator, values } = this.toNumbered(condition, nodes);

    if (operator === "is") {
      return this.compileCarried(values, attributes, binder);
    }

    if (operator === "all-of") {
      const each = values.map((value) =>
        this.compileCarried([value], attributes, binder),
      );

      return `(${each.join(" and ")})`;
    }

    if (operator !== "any") throw this.refuseOperator(condition);

    return this.compileAny(condition, { ...attributes, nodes }, binder);
  }

  /** The events carrying any of the attributes, or one beneath them. */
  private compileCarried(
    keys: readonly string[],
    attributes: AttributeSource,
    binder: QuerySqlBinder,
  ): string {
    const terms = keys.flatMap((key) => {
      const id = attributes.index.idByKey.get(key);

      return id === undefined
        ? []
        : [`l.attribute_id = ${binder.bind(id, "uuid")}`];
    });

    // Not `exists`, which DuckDB runs slower here; nor `in (...)`, an array.
    return terms.length === 0
      ? "false"
      : `e.id in (select l.calendar_event_id from ${attributes.links} as l where ${terms.join(" or ")})`;
  }

  /** A column compared with a number, or within the numbers of a range. */
  private compileComparison(
    column: string,
    condition: QuerySqlCondition,
    binder: QuerySqlBinder,
  ): string {
    const terms = this.readBounds(condition).map(
      ([{ sql }, operand]) =>
        `${column} ${sql} ${binder.bind(String(operand), "double precision")}`,
    );

    return `(${terms.join(" and ")})`;
  }

  /** A range of local days the event overlaps, as dates so files prune. */
  private compileDate(
    condition: QuerySqlCondition,
    binder: QuerySqlBinder,
  ): string {
    const { operator, values } = condition;
    const first = values[0] || OPEN_DAYS[0];
    const last = values[1] || OPEN_DAYS[1];

    if (operator !== "between") throw this.refuseOperator(condition);

    if (!this.eventFilterValuesService.areCalendarDays([first, last])) {
      throw this.refuse(condition, "takes two YYYY-MM-DD days in order");
    }

    return `(e.end_local_day >= ${binder.bind(first, "date")} and e.start_local_day <= ${binder.bind(last, "date")})`;
  }

  /** Minutes compared with numbers; the `duration` attribute's keys otherwise. */
  private compileDuration(
    condition: QuerySqlCondition,
    attributes: AttributeSource,
    binder: QuerySqlBinder,
  ): string {
    const { operator, values } = condition;

    if (operator === "any" || operator === "all-of") {
      return this.compileAttribute(condition, attributes, binder);
    }

    if (operator !== "is") {
      return this.compileComparison(DURATION_SQL, condition, binder);
    }

    return values.every((value) => NUMBER_PATTERN.test(value))
      ? this.compileEquals(DURATION_SQL, values, binder)
      : this.compileAttribute(condition, attributes, binder);
  }

  /** A column equal to any of the numbers. */
  private compileEquals(
    column: string,
    values: readonly string[],
    binder: QuerySqlBinder,
  ): string {
    const terms = values.map(
      (value) =>
        `${column} = ${binder.bind(String(Number(value)), "double precision")}`,
    );

    return `(${terms.join(" or ")})`;
  }

  /** The SQL of one condition: a column of the event, else an attribute. */
  private compileField(
    condition: QuerySqlCondition,
    attributes: AttributeSource,
    binder: QuerySqlBinder,
  ): string {
    switch (condition.field) {
      case CALENDAR_FIELDS.date: {
        return this.compileDate(condition, binder);
      }
      case CALENDAR_FIELDS.duration: {
        return this.compileDuration(condition, attributes, binder);
      }
      case CALENDAR_FIELDS.hour: {
        return this.compileHour(condition, binder);
      }
      case CALENDAR_FIELDS.text: {
        return this.compileText(condition, binder);
      }
      case CALENDAR_FIELDS.weekday: {
        return this.compileWeekday(condition, binder);
      }
      default: {
        return this.timePeriods.has(condition.field)
          ? this.compileTimeKeys(condition, binder)
          : this.compileAttribute(condition, attributes, binder);
      }
    }
  }

  /** The hour an event starts in, as numbers, a range of them, or time keys. */
  private compileHour(
    condition: QuerySqlCondition,
    binder: QuerySqlBinder,
  ): string {
    const { operator, values } = condition;

    if (operator === "is") {
      return values.every((value) => NUMBER_PATTERN.test(value))
        ? this.compileEquals("e.start_local_hour", values, binder)
        : this.compileTimeKeys(condition, binder);
    }

    // No bounds: an hour past a day's matches nothing.
    const [from, to] = values;

    if (operator === "between" && from && to && Number(from) > Number(to)) {
      throw this.refuse(condition, "takes two numbers in order");
    }

    return this.compileComparison("e.start_local_hour", condition, binder);
  }

  /** Text found in an event's name or note, whatever its case. */
  private compileText(
    condition: QuerySqlCondition,
    binder: QuerySqlBinder,
  ): string {
    const { operator, values } = condition;
    const [text] = values;

    if (operator !== "contains") throw this.refuseOperator(condition);

    if (values.length !== 1 || !text?.trim()) {
      throw this.refuse(condition, "takes one text that is not blank");
    }

    const needle = binder.bind(text.toLowerCase(), "text");

    return `(strpos(lower(e.name), ${needle}) > 0 or strpos(lower(e.note), ${needle}) > 0)`;
  }

  /** Any of the time keys, each naming a period of the event's start or end. */
  private compileTimeKeys(
    condition: QuerySqlCondition,
    binder: QuerySqlBinder,
  ): string {
    const { operator, values } = condition;

    if (operator !== "is") throw this.refuseOperator(condition);

    const terms = values.map((value) => {
      // A bare period keeps every event.
      if (this.eventFilterTimeKeysService.isTimePeriod(value)) return "true";

      const key = this.eventFilterTimeKeysService.parseTimeKey(value);

      if (key === null) {
        throw this.refuse(condition, "takes time keys");
      }

      if (key.period === "hour") {
        const column = key.edge === "end" ? END_HOUR_SQL : "e.start_local_hour";

        return `${column} = ${binder.bind(String(key.value), "bigint")}`;
      }

      if (key.period === "weekday") {
        return `extract(dow from e.${key.edge}_local_day) = ${binder.bind(String(key.value), "bigint")}`;
      }

      return `(e.${key.edge}_local_day between ${binder.bind(key.range[0], "date")} and ${binder.bind(key.range[1], "date")})`;
    });

    return `(${terms.join(" or ")})`;
  }

  /** The weekdays of the start day, from Sunday as 0, or time keys. */
  private compileWeekday(
    condition: QuerySqlCondition,
    binder: QuerySqlBinder,
  ): string {
    const { operator, values } = condition;

    // Every event starts on a weekday, so `any` only hides the exceptions.
    if (operator === "any") {
      return values.length === 0
        ? "true"
        : `not ${this.compileWeekday({ ...condition, operator: "is" }, binder)}`;
    }

    if (operator !== "is") throw this.refuseOperator(condition);

    if (values.some((value) => this.isTimeKey(value))) {
      return this.compileTimeKeys(condition, binder);
    }

    const weekdays = this.eventFilterValuesService.readIntegers(
      values,
      WEEKDAYS,
    );

    if (!weekdays?.length) {
      throw this.refuse(condition, "takes weekdays from 0, Sunday, to 6");
    }

    const terms = weekdays.map(
      (day) =>
        `extract(dow from e.start_local_day) = ${binder.bind(String(day), "bigint")}`,
    );

    return `(${terms.join(" or ")})`;
  }

  /** Whether a key names a time period or a time value. */
  private isTimeKey(key: string): boolean {
    return (
      this.eventFilterTimeKeysService.isTimePeriod(key) ||
      this.eventFilterTimeKeysService.parseTimeKey(key) !== null
    );
  }

  /** The comparisons a condition makes, a range's open end making none. */
  private readBounds(
    condition: QuerySqlCondition,
  ): [NonNullable<(typeof COMPARISONS)["at-least"]>, number][] {
    const { operator, values } = condition;
    const bounds =
      operator === "between"
        ? ([
            ["at-least", values[0]],
            ["at-most", values[1]],
          ] as const)
        : ([[operator, values[0]]] as const);

    return bounds.flatMap(([name, value]) => {
      const comparison = COMPARISONS[name];

      if (comparison === undefined) throw this.refuseOperator(condition);

      if (value === "" && operator === "between") return [];

      if (value === undefined || !Number.isFinite(Number(value))) {
        throw this.refuse(condition, "takes a number");
      }

      return [[comparison, Number(value)]];
    });
  }

  /** Why a condition's values cannot be read: nothing is left out of a query. */
  private refuse(
    { field, operator, values }: QuerySqlCondition,
    expected: string,
  ): BadRequestException {
    return new BadRequestException(
      `Bad filter "${field} ${operator} ${JSON.stringify(values)}": it ${expected}.`,
    );
  }

  /** Why a field takes no such comparison. */
  private refuseOperator({
    field,
    operator,
  }: QuerySqlCondition): BadRequestException {
    return new BadRequestException(
      `A filter on "${field}" does not take "${operator}".`,
    );
  }

  /**
   * The keys of an attribute's values that a condition compares by the number
   * their names end in, such as Harmonic 6; else the condition as it is.
   */
  private toNumbered(
    condition: QuerySqlCondition,
    nodes: readonly AttributeNode[],
  ): QuerySqlCondition {
    const { operator, values } = condition;
    const isEquality =
      operator === "is" && values.every((value) => NUMBER_PATTERN.test(value));

    if (!isEquality && operator !== "between" && !COMPARISONS[operator]) {
      return condition;
    }

    const numbers = nodes.flatMap(({ key, name }) => {
      const digits = TRAILING_NUMBER_PATTERN.exec(name)?.[0];

      return digits === undefined ? [] : [[key, Number(digits)] as const];
    });

    if (numbers.length === 0) return condition;

    const bounds = isEquality ? [] : this.readBounds(condition);
    const isMet = (value: number): boolean =>
      isEquality
        ? values.some((operand) => Number(operand) === value)
        : bounds.every(([comparison, operand]) =>
            comparison.test(value, operand),
          );

    return {
      field: condition.field,
      operator: "is",
      values: numbers.flatMap(([key, value]) => (isMet(value) ? [key] : [])),
    };
  }

  // 🌎 Public Methods

  /**
   * The map over `calendar_events e`; a `window` over `b` bounds the attribute
   * links read to its events'.
   */
  public mapOf(index: AttributeIndex, window?: string): QuerySqlMap {
    const attributes = { index, links: toAttributeLinksSql(window) };

    return {
      items: { from: "calendar_events e", id: "e.id" },
      read: () => ({
        filter: async (condition, binder) => {
          await Promise.resolve();

          return this.compileField(condition, attributes, binder);
        },
        kind: "custom",
      }),
      ties: ["e.id"],
    };
  }
}
