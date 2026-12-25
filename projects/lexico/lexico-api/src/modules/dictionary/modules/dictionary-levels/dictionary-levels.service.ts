import { Inject, Injectable } from "@nestjs/common";

import { InjectRepository, Lexeme, type Repository } from "@codebase/lexico-db";
import { queryAnalytical } from "@codebase/persistence";

import { DICTIONARY_ATTRIBUTES } from "../catalog/catalog.constants";
import { DictionaryFilterSqlService } from "../dictionary-filter-sql/dictionary-filter-sql.service";
import {
  analyticalList,
  analyticalValue,
} from "../dictionary-filter-sql/dictionary-filter-sql.utilities";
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
import type { AnalyticalSort } from "@codebase/persistence";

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
    const option = this.optionsOf(level).find(({ value }) => value === heading);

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

  /** The `headings` CTE: the chosen ones of a level, counted and numbered in the catalog's order. */
  private headingsSql(
    level: string,
    chosen: readonly DictionaryHeading[],
    parameters: unknown[],
  ): string {
    const kept = chosen
      .filter(({ attribute }) => attribute === level)
      .map(({ value }) => value);
    const where =
      kept.length > 0
        ? `where heading in (select unnest(${analyticalList(parameters, kept)}))`
        : "";
    const options = analyticalList(
      parameters,
      this.optionsOf(level).map(({ value }) => value),
    );

    return `headings as (select heading, count(*) as heading_count, array_position(${options}, heading) as heading_order from matched ${where} group by heading)`;
  }

  /** An attribute's options, in the catalog's order. */
  private optionsOf(
    level: string,
  ): readonly { name: string; note?: string; slug: string; value: string }[] {
    return (
      DICTIONARY_ATTRIBUTES.find(({ slug }) => slug === level)?.options ?? []
    );
  }

  /** The select of one page of `headings` and their total, even past the end. */
  private pageSql(
    { pagination, sorts }: DictionaryRequest,
    parameters: unknown[],
  ): { sort: AnalyticalSort; sql: string } {
    const byCount = sorts.find(({ field }) => field === "count");
    const direction = byCount?.order === "ascending" ? "asc" : "desc";
    // Both are null for lemmas without the level's value.
    const own: AnalyticalSort = [
      "heading_order nulls last",
      "heading nulls last",
    ];
    const sort: AnalyticalSort = byCount
      ? [`heading_count ${direction}`, ...own]
      : own;
    // A far page's offset is past 32 bits.
    const bigint = (value: number): string =>
      `cast(${analyticalValue(parameters, String(value))} as bigint)`;
    const limit = bigint(pagination.size);
    const offset = bigint((pagination.page - 1) * pagination.size);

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
    const { parameters, sql } = await this.requestsService.matched(
      filtering,
      request.path,
      { columns: `${expression.value} as heading`, joins: expression.joins },
    );
    const headings = this.headingsSql(level, request.chosen, parameters);

    const page = this.pageSql(request, parameters);

    return queryAnalytical<DictionaryLevelRow>(
      this.lexemeRepository.manager.dataSource,
      { sort: page.sort, sql: `${sql}, ${headings} ${page.sql}` },
      parameters,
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
