import { Injectable } from "@nestjs/common";

import {
  QuerySqlBinder,
  QuerySqlGroupingService,
  QuerySqlPaginationService,
} from "@codebase/persistence";

import { RequestsService } from "../requests/requests.service";

import { NumbersCheckService } from "./modules/numbers-check/numbers-check.service";
import { NumbersMapService } from "./modules/numbers-map/numbers-map.service";

import type { NumbersQueryRequest } from "../requests/requests.types";
import type { NumbersRelation, NumbersStatement } from "./numbers-query.types";

/**
 * Compiles the numbers page's two statements, a facet of headings and a page of
 * numbers, each running on Postgres and on DuckDB.
 */
@Injectable()
export class NumbersQueryService {
  // 🏗 Dependency Injection

  constructor(
    private readonly numbersCheckService: NumbersCheckService,
    private readonly numbersMapService: NumbersMapService,
    private readonly requestsService: RequestsService,
    private readonly querySqlGroupingService: QuerySqlGroupingService,
    private readonly querySqlPaginationService: QuerySqlPaginationService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** An unreached facet: one row a path, with no heading and no items. */
  private emptyFacet({
    metrics = [],
    paths = [[]],
  }: NumbersQueryRequest): NumbersStatement {
    const columns = [...new Set(metrics)].map(
      (slug) => `, null::double precision as "${slug}"`,
    );
    const places = paths.map((_path, at) => `(${String(at)})`);

    return {
      parameters: [],
      sort: [`"path"`],
      sql: `select "path", 0 as "total", 0 as "items", null::text as "slug", null::integer as "count"${columns.join("")} from (values ${places.join(", ")}) as "opened"("path")`,
    };
  }

  /** Each path's headings as the builder reads them. */
  private pathsOf({
    paths = [[]],
  }: NumbersQueryRequest): ReturnType<NumbersQueryService["headingOf"]>[][] {
    return paths.map((path) => path.map((heading) => this.headingOf(heading)));
  }

  // 🌎 Public Methods

  /**
   * A page of headings a path: `path`, `total`, `items`, `slug`, `count`, metrics.
   * @throws NOT_FOUND for an unknown slug, or RangeError for a bad query.
   */
  public async compileFacet(
    request: NumbersQueryRequest,
    relation: NumbersRelation = "enumerrans_analytical.numbers",
  ): Promise<NumbersStatement> {
    const { count } = this.numbersCheckService.check(request);
    const { facets = [], filter, metrics = [], page } = request;
    const paths = this.pathsOf(request);
    // Equally deep, so every path opens the same facet.
    const facet = facets[paths[0]?.length ?? 0];
    if (facet === undefined) return this.emptyFacet(request);
    const map = this.numbersMapService.mapOf(relation, facet);
    const binder = new QuerySqlBinder();
    const statement = await this.querySqlGroupingService.compileFacet(
      {
        field: facet,
        filter,
        metrics: this.requestsService
          .metricsOf(metrics)
          .map((metric) => this.numbersMapService.metricOf(metric)),
        page,
        paths,
        sorting: count === undefined ? [] : [count],
      },
      map,
      binder,
    );

    return { ...statement, parameters: [...binder.parameters] };
  }

  /**
   * A page of numbers a path: `path`, `total` and `id`.
   * @throws NOT_FOUND for an unknown slug, or RangeError for a bad query.
   */
  public async compileNumbers(
    request: NumbersQueryRequest,
    relation: NumbersRelation = "enumerrans_analytical.numbers",
  ): Promise<NumbersStatement> {
    const { number } = this.numbersCheckService.check(request);
    const { filter, page } = request;
    const binder = new QuerySqlBinder();
    const statement = await this.querySqlPaginationService.compilePage(
      {
        filter,
        page,
        paths: this.pathsOf(request),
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
