import { Injectable } from "@nestjs/common";

import {
  compileFilter,
  compileHeading,
  compileLevel,
  compilePage,
  QuerySqlBinder,
} from "@codebase/persistence";

import { metricsOf } from "../requests/requests.utilities";

import { NumbersCheckService } from "./modules/numbers-check/numbers-check.service";
import { NumbersMapService } from "./modules/numbers-map/numbers-map.service";
import { metricOf } from "./modules/numbers-map/numbers-map.utilities";
import { chosenSlugsOf, headingOf } from "./numbers-query.utilities";

import type { NumbersQueryRequest } from "../requests/requests.types";
import type { NumbersRelation, NumbersStatement } from "./numbers-query.types";
import type { QuerySqlMap } from "@codebase/persistence";

/**
 * Compiles the numbers page's two statements, a level of headings and a page of
 * numbers, each running on Postgres and on DuckDB.
 */
@Injectable()
export class NumbersQueryService {
  // 🏗 Dependency Injection

  constructor(
    private readonly numbersCheckService: NumbersCheckService,
    private readonly numbersMapService: NumbersMapService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * A level with no heading to group: one row, its `items` the numbers kept
   * when the level is reached, else 0.
   */
  private async emptyLevel(
    { filter, levels = [], metrics = [], path = [] }: NumbersQueryRequest,
    map: QuerySqlMap,
  ): Promise<NumbersStatement> {
    const columns = [...new Set(metrics)].map(
      (slug) => `, null::double precision as "${slug}"`,
    );
    const binder = new QuerySqlBinder();
    let items = `0 as "items"`;
    let clause = "";
    if (levels[path.length] !== undefined) {
      const conditions = await Promise.all([
        compileFilter(filter, map, binder),
        ...path.map(async (heading) =>
          compileHeading(headingOf(heading), map, binder),
        ),
      ]);
      clause = `with "filtering" as (select ${map.items.id} from ${map.items.from} where ${conditions.join(" and ")})\n`;
      items = `(select count(*)::integer from "filtering") as "items"`;
    }

    return {
      parameters: [...binder.parameters],
      // One row.
      sort: [`"total"`],
      sql: `${clause}select 0 as "total", ${items}, null::text as "slug", null::integer as "count"${columns.join("")}`,
    };
  }

  // 🌎 Public Methods

  /**
   * A page of the reached level's headings: `total`, `items`, `slug`, `count`, metrics.
   * @throws NOT_FOUND for an unknown slug, or RangeError for a bad query.
   */
  public async compileLevel(
    request: NumbersQueryRequest,
    relation: NumbersRelation = "enumerrans_analytical.numbers",
  ): Promise<NumbersStatement> {
    const { count } = this.numbersCheckService.check(request);
    const { chosenHeadings = [], filter, levels = [], page } = request;
    const { metrics = [], path = [] } = request;
    const level = levels[path.length];
    const map = this.numbersMapService.mapOf(relation, level);
    const headings =
      level === undefined ? undefined : chosenSlugsOf(level, chosenHeadings);
    if (level === undefined || headings === undefined) {
      return this.emptyLevel(request, map);
    }
    const binder = new QuerySqlBinder();
    const statement = await compileLevel(
      {
        field: level,
        filter,
        headings,
        metrics: metricsOf(metrics).map((metric) => metricOf(metric)),
        order: count?.order,
        page,
        path: path.map((heading) => headingOf(heading)),
      },
      map,
      binder,
    );

    return { ...statement, parameters: [...binder.parameters] };
  }

  /**
   * A page of the numbers kept: a `total` and `id` per row.
   * @throws NOT_FOUND for an unknown slug, or RangeError for a bad query.
   */
  public async compileNumbers(
    request: NumbersQueryRequest,
    relation: NumbersRelation = "enumerrans_analytical.numbers",
  ): Promise<NumbersStatement> {
    const { number } = this.numbersCheckService.check(request);
    const { filter, page, path = [] } = request;
    const binder = new QuerySqlBinder();
    const statement = await compilePage(
      {
        filter,
        page,
        path: path.map((heading) => headingOf(heading)),
        sorting: number === undefined ? [] : [number],
      },
      this.numbersMapService.mapOf(relation),
      binder,
    );

    return { ...statement, parameters: [...binder.parameters] };
  }
}
