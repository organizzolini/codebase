import { BadRequestException, Injectable } from "@nestjs/common";

import { QuerySqlBinder, QuerySqlFilterService } from "@codebase/persistence";

import {
  CALENDAR_FIELDS,
  OPEN_DAYS,
  toOverlapSql,
} from "./filtering.constants";
import { EventFilterMapService } from "./modules/event-filter-map/event-filter-map.service";
import { EventFilterTimeKeysService } from "./modules/event-filter-time-keys/event-filter-time-keys.service";
import { EventFilterValuesService } from "./modules/event-filter-values/event-filter-values.service";

import type { AttributeIndex } from "../attributes/attributes.types";
import type { DateRange, FilterSql, ReadDates } from "./filtering.types";
import type {
  QuerySqlCondition,
  QuerySqlMap,
  QuerySqlNode,
} from "@codebase/persistence";

/**
 * Compiles a query's filter to a condition on `calendar_events e`, and reads the
 * days that bound it.
 */
@Injectable()
export class FilteringService {
  // 🏗 Dependency Injection

  constructor(
    private readonly eventFilterMapService: EventFilterMapService,
    private readonly eventFilterTimeKeysService: EventFilterTimeKeysService,
    private readonly eventFilterValuesService: EventFilterValuesService,
    private readonly querySqlFilterService: QuerySqlFilterService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The conditions every event must meet: the top level of the tree. */
  private listTopConditions(root: null | QuerySqlNode): QuerySqlCondition[] {
    const nodes = root?.and ?? (root ? [root] : []);

    return nodes.flatMap((node) => {
      let inner = node;

      while (inner.not?.not) inner = inner.not.not;

      return inner.condition ? [inner.condition] : [];
    });
  }

  /** A date range's days, an open end reaching as far as the calendar does. */
  private readDays({
    field,
    operator,
    values,
  }: QuerySqlCondition): DateRange | null {
    if (field !== CALENDAR_FIELDS.date || operator !== "between") return null;

    const first = values[0] || OPEN_DAYS[0];
    const last = values[1] || OPEN_DAYS[1];

    return this.eventFilterValuesService.areCalendarDays([first, last])
      ? [first, last]
      : null;
  }

  // 🌎 Public Methods

  /**
   * Runs the shared builder over the calendar's fields, every reader value
   * bound. The dates bound the attribute links it reads.
   */
  public async build<Built>(
    { dates, index }: { dates: DateRange | null; index: AttributeIndex },
    run: (map: QuerySqlMap, binder: QuerySqlBinder) => Promise<Built>,
  ): Promise<{ built: Built; parameters: unknown[] }> {
    const binder = new QuerySqlBinder();
    const map = this.eventFilterMapService.mapOf(
      index,
      dates === null ? undefined : toOverlapSql("b", dates),
    );

    try {
      const built = await run(map, binder);

      return { built, parameters: [...binder.parameters] };
    } catch (error) {
      // The builder's refusal of a field or an operator is the reader's fault.
      if (error instanceof RangeError) {
        throw new BadRequestException(error.message);
      }

      throw error;
    }
  }

  /** The filter as SQL over `calendar_events e`. */
  public async compile(
    root: null | QuerySqlNode,
    options: { dates: DateRange | null; index: AttributeIndex },
  ): Promise<FilterSql> {
    if (root === null) return { condition: null, parameters: [] };

    const { built, parameters } = await this.build(
      options,
      async (map, binder) =>
        this.querySqlFilterService.compileFilter(root, map, binder),
    );

    return { condition: built, parameters };
  }

  /**
   * The days of the filter's date range, else of its first time keys that bound
   * some; both from the top level alone.
   */
  public readDates(root: null | QuerySqlNode): ReadDates {
    const conditions = this.listTopConditions(root);

    for (const condition of conditions) {
      const days = this.readDays(condition);

      if (days !== null) return { dates: days, spanDates: days };
    }

    for (const { operator, values } of conditions) {
      const days =
        operator === "is"
          ? this.eventFilterTimeKeysService.readDateRange(values)
          : null;

      if (days !== null) return { dates: days, spanDates: null };
    }

    return { dates: null, spanDates: null };
  }
}
