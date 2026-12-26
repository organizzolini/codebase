import { Inject, Injectable } from "@nestjs/common";

import { InjectRepository, Lexeme, type Repository } from "@codebase/lexico-db";
import {
  AnalyticalIngestService,
  QuerySqlBinder,
  QuerySqlLevelService,
} from "@codebase/persistence";

import { AttributesService } from "../attributes/attributes.service";
import { DictionaryFilteringService } from "../dictionary-filtering/dictionary-filtering.service";
import { DictionaryRequestsService } from "../dictionary-requests/dictionary-requests.service";

import type { DictionaryRequest } from "../dictionary-requests/dictionary-requests.types";
import type { DictionaryLevelRow } from "./dictionary-levels.types";
import type {
  FilteringInput,
  GraphQLData,
  LevelPage,
  QueryInput,
} from "@codebase/interface";
import type { QuerySqlHeading } from "@codebase/persistence";

/**
 * Groups the lemmas a query matches under the next level's headings, in one DuckDB statement over the copies.
 */
@Injectable()
export class DictionaryLevelsService {
  // 🏗 Dependency Injection

  public constructor(
    @InjectRepository(Lexeme)
    private readonly lexemeRepository: Repository<Lexeme>,
    @Inject(DictionaryFilteringService)
    private readonly filteringService: DictionaryFilteringService,
    @Inject(DictionaryRequestsService)
    private readonly requestsService: DictionaryRequestsService,
    private readonly attributesService: AttributesService,
    private readonly analyticalIngestService: AnalyticalIngestService,
    private readonly querySqlLevelService: QuerySqlLevelService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** A level's chosen headings, in menu order. */
  private chosenOf(
    level: string,
    chosen: readonly QuerySqlHeading[],
  ): string[] {
    return this.attributesService
      .headingOptionsOf(level)
      .flatMap(({ slug }) =>
        chosen.some(({ field, value }) => field === level && value === slug)
          ? [slug]
          : [],
      );
  }

  /** A page of one level's headings, from one statement. */
  private async rowsOf(
    level: string,
    filtering: FilteringInput | undefined,
    { chosen, pagination, path, sorts }: DictionaryRequest,
  ): Promise<DictionaryLevelRow[]> {
    const binder = new QuerySqlBinder();
    const { filter, map } = await this.filteringService.prepare(
      filtering,
      binder,
      [level, ...path.map(({ field }) => field)],
    );
    const statement = await this.querySqlLevelService.compileLevel(
      {
        field: level,
        filter,
        headings: this.chosenOf(level, chosen),
        order: sorts.find(({ field }) => field === "count")?.order,
        page: {
          limit: pagination.size,
          offset: (pagination.page - 1) * pagination.size,
        },
        path,
      },
      map,
      binder,
    );

    return this.analyticalIngestService.query<DictionaryLevelRow>(
      this.lexemeRepository.manager.dataSource,
      statement,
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
      this.filteringService.check(filtering);

      return { headings: [], pageInfo: { ...request.pagination, total: 0 } };
    }

    const rows = await this.rowsOf(level, filtering, request);

    const options = this.attributesService.headingOptionsOf(level);

    return {
      headings: rows.flatMap(({ count, slug }) =>
        options
          .filter((option) => option.slug === slug)
          .map((option) => ({
            count: Number(count),
            filter: `${level}/${option.slug}`,
            metrics: [],
            name: option.name,
            note: option.note ?? null,
          })),
      ),
      pageInfo: {
        ...request.pagination,
        total: rows[0]?.total ?? 0,
      },
    };
  }
}
