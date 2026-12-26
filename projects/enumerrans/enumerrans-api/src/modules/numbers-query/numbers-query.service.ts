import { Injectable } from "@nestjs/common";

import { ATTRIBUTES, BUCKETS } from "@codebase/enumerrans-core";
import {
  QUERY_SQL_OTHER,
  QuerySqlBinder,
  QuerySqlFilterService,
  QuerySqlLevelService,
  QuerySqlPageService,
} from "@codebase/persistence";

import { RequestsService } from "../requests/requests.service";

import { NumbersCheckService } from "./modules/numbers-check/numbers-check.service";
import { NumbersMapService } from "./modules/numbers-map/numbers-map.service";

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
    private readonly requestsService: RequestsService,
    private readonly querySqlFilterService: QuerySqlFilterService,
    private readonly querySqlLevelService: QuerySqlLevelService,
    private readonly querySqlPageService: QuerySqlPageService,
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
        this.querySqlFilterService.compileFilter(filter, map, binder),
        ...path.map(async (heading) =>
          this.querySqlFilterService.compileHeading(
            this.headingOf(heading),
            map,
            binder,
          ),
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
   * A level's own chosen headings' slugs, in the level's order, `other` last:
   * empty for none chosen, undefined when the chosen can have no heading.
   */
  public chosenSlugsOf(
    level: string,
    chosenHeadings: readonly string[],
  ): string[] | undefined {
    const own = chosenHeadings
      .filter((heading) => heading.startsWith(`${level}/`))
      .map((heading) => heading.slice(level.length + 1));
    if (own.length === 0) return [];

    const bucket = BUCKETS.find(({ slug }) => slug === level);
    if (bucket !== undefined) {
      const rankOf = (slug: string): number =>
        slug === QUERY_SQL_OTHER
          ? Number.MAX_SAFE_INTEGER
          : this.numbersMapService.bucketKeyOf(bucket, slug);

      return own.toSorted((first, second) => rankOf(first) - rankOf(second));
    }

    const attribute = ATTRIBUTES.find((candidate) => candidate.slug === level);
    const values =
      attribute !== undefined && "values" in attribute ? attribute.values : [];
    // The attribute's order, `other` last.
    const listed = [
      ...values.filter(
        (slug) => own.includes(slug) && this.numbersMapService.isEnabled(slug),
      ),
      ...(own.includes(QUERY_SQL_OTHER) ? [QUERY_SQL_OTHER] : []),
    ];

    return listed.length === 0 ? undefined : listed;
  }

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
      level === undefined
        ? undefined
        : this.chosenSlugsOf(level, chosenHeadings);
    if (level === undefined || headings === undefined) {
      return this.emptyLevel(request, map);
    }
    const binder = new QuerySqlBinder();
    const statement = await this.querySqlLevelService.compileLevel(
      {
        field: level,
        filter,
        headings,
        metrics: this.requestsService
          .metricsOf(metrics)
          .map((metric) => this.numbersMapService.metricOf(metric)),
        order: count?.order,
        page,
        path: path.map((heading) => this.headingOf(heading)),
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
    const statement = await this.querySqlPageService.compilePage(
      {
        filter,
        page,
        path: path.map((heading) => this.headingOf(heading)),
        sorting: number === undefined ? [] : [number],
      },
      this.numbersMapService.mapOf(relation),
      binder,
    );

    return { ...statement, parameters: [...binder.parameters] };
  }

  /** A `group/filter` heading as the builder reads it. */
  public headingOf(heading: string): { field: string; value: string } {
    const [field = "", value = ""] = heading.split("/");

    return { field, value };
  }

  /** The total a statement repeats on each of its rows. */
  public totalOf(rows: readonly { total: number }[]): number {
    return Math.max(0, ...rows.map(({ total }) => total));
  }
}
