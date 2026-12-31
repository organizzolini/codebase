import { BadRequestException, Injectable } from "@nestjs/common";

import {
  QUERY_SQL_OTHER,
  QuerySqlFilteringService,
} from "@codebase/persistence";

import { TRAILING_NUMBER_PATTERN } from "../../../attributes/attributes.constants";
import {
  CALENDAR_FIELDS,
  DURATION_SQL,
  END_HOUR_SQL,
  END_TIME_PREFIX,
  EVENTS_MAP,
  NUMBER_PATTERN,
  OPEN_DAYS,
  TIME_PERIOD_IDS,
  WEEKDAYS,
} from "../../filtering.constants";
import { EventFilterTimeKeysService } from "../event-filter-time-keys/event-filter-time-keys.service";
import { EventFilterValuesService } from "../event-filter-values/event-filter-values.service";

import type { AttributeIndex } from "../../../attributes/attributes.types";
import type { EventsBinder } from "../events-binder/events-binder.entities";
import type {
  QuerySqlCondition,
  QuerySqlMap,
  QuerySqlStorage,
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
    private readonly querySqlFilteringService: QuerySqlFilteringService,
  ) {}

  // 🔐 Private Fields

  /** The fields an event's columns answer. */
  private readonly fields = new Set<string>([
    ...Object.values(CALENDAR_FIELDS),
    ...TIME_PERIOD_IDS,
  ]);

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Whether every value is a number, rather than a key. */
  private areNumbers(values: readonly string[]): boolean {
    return values.every((value) => NUMBER_PATTERN.test(value));
  }

  /** An attribute, by the events' links to it and to its values. */
  private attributeOf(
    slug: string,
    index: AttributeIndex,
    binder: EventsBinder,
  ): QuerySqlStorage {
    const id = index.idByKey.get(slug);
    if (id === undefined) {
      throw new BadRequestException(`Unknown attribute "${slug}".`);
    }

    const nodes = [id, ...(index.children.get(id) ?? [])].flatMap(
      (nodeId) => index.nodes.get(nodeId) ?? [],
    );
    // The number a name ends in, such as Harmonic 6.
    const numbers = nodes.flatMap(({ key, name }) => {
      const digits = TRAILING_NUMBER_PATTERN.exec(name)?.[0];

      return digits === undefined ? [] : [[key, Number(digits)] as const];
    });

    return {
      idsOf: (key) => {
        const held = index.idByKey.get(key);

        return held === undefined
          ? []
          : [held, ...(index.children.get(held) ?? [])];
      },
      kind: "link",
      ...(numbers.length > 0 && { numbers: new Map(numbers) }),
      table: binder.links,
      values: nodes.map(({ key }) => key),
    };
  }

  /** A range of local days the event overlaps, as dates so files prune. */
  private compileDate(
    condition: QuerySqlCondition,
    binder: EventsBinder,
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

  /** The SQL of a condition on what an event's columns say. */
  private async compileField(
    condition: QuerySqlCondition,
    index: AttributeIndex,
    binder: EventsBinder,
  ): Promise<string> {
    const { field, operator, values } = condition;

    switch (field) {
      case CALENDAR_FIELDS.date: {
        return this.compileDate(condition, binder);
      }
      case CALENDAR_FIELDS.duration: {
        const isNamed =
          ["all-of", "any"].includes(operator) ||
          (operator === "is" && !this.areNumbers(values));

        // Minutes compared with numbers; else the attribute's own keys.
        return this.compileStored(
          condition,
          isNamed
            ? this.attributeOf(field, index, binder)
            : { kind: "column", sql: DURATION_SQL, type: "double precision" },
          binder,
        );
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
        return this.compileTimeKeys(condition, binder);
      }
    }
  }

  /** The hour an event starts in, as numbers, a range of them, or time keys. */
  private async compileHour(
    condition: QuerySqlCondition,
    binder: EventsBinder,
  ): Promise<string> {
    const { operator, values } = condition;

    if (operator === "is" && !this.areNumbers(values)) {
      return this.compileTimeKeys(condition, binder);
    }

    // An hour is one number, which every event has.
    if (operator === "all-of" || operator === "any") {
      throw this.refuseOperator(condition);
    }

    // No bounds: an hour past a day's matches nothing.
    const [from, to] = values;

    if (operator === "between" && from && to && Number(from) > Number(to)) {
      throw this.refuse(condition, "takes two numbers in order");
    }

    return this.compileStored(
      condition,
      {
        kind: "column",
        sql: "e.start_local_hour",
        type: "double precision",
      },
      binder,
    );
  }

  /** A condition, `other` among a time facet's values being an open edge, which is in no period. */
  private async compileOpenEdge(
    condition: QuerySqlCondition,
    index: AttributeIndex,
    binder: EventsBinder,
  ): Promise<string> {
    const { field, operator } = condition;
    const values = condition.values.filter(
      (value) => value !== QUERY_SQL_OTHER,
    );
    const isOther =
      operator === "is" && values.length < condition.values.length;

    if (!isOther || !this.eventFilterTimeKeysService.isTimePeriod(field)) {
      return this.compileField(condition, index, binder);
    }

    const edge = field.startsWith(END_TIME_PREFIX) ? "end" : "start";
    const open = `isfinite(e.${edge}_local_day) is not true`;

    return values.length === 0
      ? open
      : `(${open} or ${await this.compileField({ ...condition, values }, index, binder)})`;
  }

  /** One condition on a field, through the shared builder. */
  private async compileStored(
    condition: QuerySqlCondition,
    storage: QuerySqlStorage,
    binder: EventsBinder,
  ): Promise<string> {
    return this.querySqlFilteringService.compileFilter(
      { condition },
      { ...EVENTS_MAP, read: () => storage },
      binder,
    );
  }

  /** Text found in an event's name or note, whatever its case. */
  private compileText(
    condition: QuerySqlCondition,
    binder: EventsBinder,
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
    binder: EventsBinder,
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
    binder: EventsBinder,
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

  // 🌎 Public Methods

  /** The map over `events e`: a field of its columns, else an attribute. */
  public mapOf(index: AttributeIndex, binder: EventsBinder): QuerySqlMap {
    return {
      ...EVENTS_MAP,
      read: (slug) =>
        this.fields.has(slug)
          ? {
              filter: async (condition) =>
                this.compileOpenEdge(condition, index, binder),
              kind: "custom",
            }
          : this.attributeOf(slug, index, binder),
    };
  }
}
