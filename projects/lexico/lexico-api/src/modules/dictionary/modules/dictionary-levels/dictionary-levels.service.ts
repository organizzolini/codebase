import { Inject, Injectable } from "@nestjs/common";

import { QueryPathsService } from "@codebase/interface";
import { InjectRepository, Lexeme, type Repository } from "@codebase/lexico-db";
import {
  AnalyticalIngestService,
  QuerySqlBinder,
  QuerySqlGroupingService,
} from "@codebase/persistence";

import { AttributesService } from "../attributes/attributes.service";
import { DictionaryFilteringService } from "../dictionary-filtering/dictionary-filtering.service";
import { DictionaryRequestsService } from "../dictionary-requests/dictionary-requests.service";

import type { DictionaryRequest } from "../dictionary-requests/dictionary-requests.types";
import type { DictionaryLevelRow } from "./dictionary-levels.types";
import type { GraphQLData, LevelPage, QueryInput } from "@codebase/interface";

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
    private readonly queryPathsService: QueryPathsService,
    private readonly querySqlGroupingService: QuerySqlGroupingService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** A page's rows as the level's headings, each named by its option. */
  private headingsOf(
    level: string,
    rows: readonly DictionaryLevelRow[],
  ): GraphQLData<LevelPage>["headings"] {
    const options = this.attributesService.headingOptionsOf(level);

    return rows.flatMap(({ count, slug }) =>
      options
        .filter((option) => option.slug === slug)
        .map((option) => ({
          count: Number(count),
          filter: `${level}/${option.slug}`,
          metrics: [],
          name: option.name,
          note: option.note ?? null,
        })),
    );
  }

  /** A page for each query, alike but for their paths. */
  private async pagesOf(
    inputs: readonly GraphQLData<QueryInput>[],
  ): Promise<GraphQLData<LevelPage>[]> {
    const requests = inputs.map((input) => this.requestsService.read(input));
    const request = this.queryPathsService.firstOf(requests);
    const level = request.levels[request.path.length];

    if (level === undefined) {
      // A bad filter is refused at every depth.
      this.filteringService.check(request.filtering);

      return requests.map(({ pagination }) => ({
        headings: [],
        pageInfo: { ...pagination, total: 0 },
      }));
    }

    const rows = await this.rowsOf(
      level,
      request,
      requests.map(({ path }) => path),
    );

    return this.queryPathsService.rowsOf(rows, requests.length).map((own) => ({
      headings: this.headingsOf(level, own),
      pageInfo: {
        ...request.pagination,
        total: own[0]?.total ?? 0,
      },
    }));
  }

  /** A page of one level's headings for each path, from one statement. */
  private async rowsOf(
    level: string,
    { filtering, pagination, path, sorts }: DictionaryRequest,
    paths: readonly DictionaryRequest["path"][],
  ): Promise<DictionaryLevelRow[]> {
    const binder = new QuerySqlBinder();
    const { filter, map } = await this.filteringService.prepare(
      filtering,
      binder,
      // Every path opens the same attributes.
      [level, ...path.map(({ field }) => field)],
    );
    const statement = await this.querySqlGroupingService.compileLevel(
      {
        field: level,
        filter,
        order: sorts.find(({ field }) => field === "count")?.order,
        page: {
          limit: pagination.size,
          offset: (pagination.page - 1) * pagination.size,
        },
        paths,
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
    return this.queryPathsService.firstOf(await this.pagesOf([input]));
  }

  /**
   * What `level` answers for each path, all from one statement.
   * @throws as `level` does, or BAD_USER_INPUT for bad paths.
   */
  public async levelByPath(
    input: GraphQLData<QueryInput>,
    paths: readonly (readonly string[])[],
  ): Promise<GraphQLData<LevelPage>[]> {
    return this.pagesOf(this.queryPathsService.queriesOf(input, paths));
  }
}
