import { BadRequestException, Injectable } from "@nestjs/common";

import { QuerySqlFilteringService } from "@codebase/persistence";

import { CALENDAR_FIELDS, OPEN_DAYS } from "./filtering.constants";
import { EventFilterMapService } from "./modules/event-filter-map/event-filter-map.service";
import { EventFilterTimeKeysService } from "./modules/event-filter-time-keys/event-filter-time-keys.service";
import { EventFilterValuesService } from "./modules/event-filter-values/event-filter-values.service";

import type { AttributeIndex } from "../attributes/attributes.types";
import type { DateRange, ReadDates } from "./filtering.types";
import type { EventsBinder } from "./modules/events-binder/events-binder.entities";
import type {
  QuerySqlCondition,
  QuerySqlHeading,
  QuerySqlMap,
  QuerySqlNode,
  QuerySqlPaginationQuery,
} from "@codebase/persistence";

/**
 * Compiles a query's filter to a condition on `events e`, and reads the
 * days that bound it.
 */
@Injectable()
export class FilteringService {
  // 🏗 Dependency Injection

  constructor(
    private readonly eventFilterMapService: EventFilterMapService,
    private readonly eventFilterTimeKeysService: EventFilterTimeKeysService,
    private readonly eventFilterValuesService: EventFilterValuesService,
    private readonly querySqlFilteringService: QuerySqlFilteringService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The days from the first to the last of every range; none when one has none. */
  private coverDays(ranges: readonly (DateRange | null)[]): DateRange | null {
    const known = ranges.filter((range) => range !== null);
    const first = known.map(([day]) => day).toSorted()[0];
    const last = known
      .map(([, day]) => day)
      .toSorted()
      .at(-1);
    const isCovered = known.length === ranges.length;

    return isCovered && first !== undefined && last !== undefined
      ? [first, last]
      : null;
  }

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

  /** The days of the first conditions' values that are time keys bounding some. */
  private readKeys(
    conditions: readonly (readonly string[])[],
  ): DateRange | null {
    for (const values of conditions) {
      const days = this.eventFilterTimeKeysService.readDateRange(values);

      if (days !== null) return days;
    }

    return null;
  }

  // 🌎 Public Methods

  /** Runs the shared builder over the calendar's fields. */
  public async build<Built>(
    index: AttributeIndex,
    binder: EventsBinder,
    run: (map: QuerySqlMap) => Promise<Built>,
  ): Promise<Built> {
    try {
      return await run(this.eventFilterMapService.mapOf(index, binder));
    } catch (error) {
      // The builder's refusal of a field or an operator is the reader's fault.
      if (error instanceof RangeError) {
        throw new BadRequestException(error.message);
      }

      throw error;
    }
  }

  /** The events `e` a filter keeps, once for each opened path they are under. */
  public async compile(
    query: Pick<QuerySqlPaginationQuery, "filter" | "paths">,
    index: AttributeIndex,
    binder: EventsBinder,
  ): ReturnType<QuerySqlFilteringService["compileKept"]> {
    return this.build(index, binder, async (map) =>
      this.querySqlFilteringService.compileKept(query, map, binder),
    );
  }

  /**
   * The days of the filter's date range, else of the first time keys that bound
   * some, its own or each path's; both from the top level alone.
   */
  public readDates(
    root: null | QuerySqlNode,
    paths: readonly (readonly QuerySqlHeading[])[] = [[]],
  ): ReadDates {
    const conditions = this.listTopConditions(root);

    for (const condition of conditions) {
      const days = this.readDays(condition);

      if (days !== null) return { dates: days, spanDates: days };
    }

    const keys = conditions.flatMap(({ operator, values }) =>
      operator === "is" ? [values] : [],
    );
    const dates = paths.map((path) =>
      this.readKeys([...keys, ...path.map(({ value }) => [value])]),
    );

    return { dates: this.coverDays(dates), spanDates: null };
  }
}
