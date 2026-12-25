import { Inject, Injectable } from "@nestjs/common";

import { InjectRepository, Lexeme, type Repository } from "@codebase/lexico-db";
import {
  type AnalyticalSort,
  queryAnalytical,
  type QuerySqlBinder,
} from "@codebase/persistence";

import { DictionaryFilterSqlService } from "../dictionary-filter-sql/dictionary-filter-sql.service";
import { headingOptionsOf } from "../dictionary-filter-sql/dictionary-filter-sql.utilities";
import { DictionaryRequestsService } from "../dictionary-requests/dictionary-requests.service";

import type {
  DictionaryHeading,
  DictionaryRequest,
} from "../dictionary-requests/dictionary-requests.types";
import type { DictionaryLevelRow } from "./dictionary-levels.types";
import type {
  FilteringInput,
  GraphQLData,
  Heading,
  LevelPage,
  QueryInput,
} from "@codebase/interface";

/**
 * Groups the lemmas a query matches under the next level's headings, in one DuckDB statement over the copies.
 */
@Injectable()
export class DictionaryLevelsService {
  // 🏗 Dependency Injection

  public constructor(
    @InjectRepository(Lexeme)
    private readonly lexemeRepository: Repository<Lexeme>,
    @Inject(DictionaryFilterSqlService)
    private readonly filterSqlService: DictionaryFilterSqlService,
    @Inject(DictionaryRequestsService)
    private readonly requestsService: DictionaryRequestsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The heading a counted stored value stands for. */
  private headingOf(
    level: string,
    {
      heading,
      heading_count: count,
    }: { heading: string; heading_count: string },
  ): GraphQLData<Heading> {
    const option = headingOptionsOf(level).find(
      ({ value }) => value === heading,
    );

    // A value without an option would leave the counts short of the total.
    if (!option) throw new Error(`No ${level} option stores ${heading}.`);

    return {
      count: Number(count),
      filter: `${level}/${option.slug}`,
      metrics: [],
      name: option.name,
      note: option.note ?? null,
    };
  }

  /** The `headings` CTE: the chosen ones of a level, counted and numbered in the values' order. */
  private headingsSql(
    level: string,
    chosen: readonly DictionaryHeading[],
    binder: QuerySqlBinder,
  ): string {
    const kept = chosen
      .filter(({ attribute }) => attribute === level)
      .map(({ value }) => value);
    const where =
      kept.length > 0
        ? `where heading in (select unnest(${this.listOf(binder, kept)}))`
        : "";
    const options = this.listOf(
      binder,
      headingOptionsOf(level).map(({ value }) => value),
    );

    return `headings as (select heading, heading = '' as heading_other, count(*) as heading_count, array_position(${options}, heading) as heading_order from matched ${where} group by heading)`;
  }

  /** Comma-free values as one DuckDB list. */
  private listOf(binder: QuerySqlBinder, values: readonly string[]): string {
    return `string_to_array(${binder.bind(values.join(","), "text")}, ',')`;
  }

  /** The select of one page of `headings` and their total, even past the end. */
  private pageSql(
    { pagination, sorts }: DictionaryRequest,
    binder: QuerySqlBinder,
  ): { sort: AnalyticalSort; sql: string } {
    const byCount = sorts.find(({ field }) => field === "count");
    const direction = byCount?.order === "ascending" ? "asc" : "desc";
    const own: AnalyticalSort = [
      "heading_order nulls last",
      "heading nulls last",
    ];
    // `other` comes last under every order.
    const sort: AnalyticalSort = byCount
      ? ["heading_other", `heading_count ${direction}`, ...own]
      : ["heading_other", ...own];
    // A far page's offset is past 32 bits.
    const limit = binder.bind(pagination.size, "bigint");
    const offset = binder.bind(
      (pagination.page - 1) * pagination.size,
      "bigint",
    );

    return {
      sort,
      sql: `select totals.total, page.heading, page.heading_count from (select count(*) as total from headings) as totals left join (select * from headings order by ${sort.join(", ")} limit ${limit} offset ${offset}) as page on true`,
    };
  }

  /** A page of one level's headings, from one statement. */
  private async rowsOf(
    level: string,
    filtering: FilteringInput | undefined,
    request: DictionaryRequest,
  ): Promise<DictionaryLevelRow[]> {
    const expression = this.filterSqlService.expressionOf(level);
    const { binder, sql } = await this.requestsService.matched(
      filtering,
      request.path,
      { columns: `${expression.value} as heading`, joins: expression.joins },
    );
    const headings = this.headingsSql(level, request.chosen, binder);
    const page = this.pageSql(request, binder);

    return queryAnalytical<DictionaryLevelRow>(
      this.lexemeRepository.manager.dataSource,
      { sort: page.sort, sql: `${sql}, ${headings} ${page.sql}` },
      [...binder.parameters],
    );
  }

  // 🌎 Public Methods

  /**
   * A page of the headings the path opens.
   * @throws a GraphQL error for an unknown slug or invalid query.
   */
  public async level(
    input: GraphQLData<QueryInput>,
  ): Promise<GraphQLData<LevelPage>> {
    const request = this.requestsService.read(input);
    const filtering = input.filtering ?? undefined;
    const level = request.levels[request.path.length];

    if (level === undefined) {
      // A bad filter is refused at every depth.
      this.filterSqlService.check(filtering);

      return { headings: [], pageInfo: { ...request.pagination, total: 0 } };
    }

    const rows = await this.rowsOf(level, filtering, request);

    return {
      headings: rows.flatMap(({ heading, heading_count }) =>
        heading === null || heading_count === null
          ? []
          : [this.headingOf(level, { heading, heading_count })],
      ),
      pageInfo: {
        ...request.pagination,
        total: Number(rows[0]?.total ?? 0),
      },
    };
  }
}
