import { Inject, Injectable } from "@nestjs/common";

import { InjectRepository, Lexeme, type Repository } from "@codebase/lexico-db";
import {
  AnalyticalIngestService,
  QuerySqlBinder,
  QuerySqlPaginationService,
} from "@codebase/persistence";

import { DictionaryFilteringService } from "../../../dictionary-filtering/dictionary-filtering.service";

import { DEFAULT_SORTS, SORT_KEYS } from "./dictionary-ranking.constants";

import type {
  DictionaryRequest,
  DictionarySort,
} from "../../../dictionary-requests/dictionary-requests.types";
import type { DictionaryPageRow } from "./dictionary-ranking.types";
import type { QuerySqlSorting } from "@codebase/persistence";

/**
 * Ranks the lemmas a query matches, in one DuckDB statement over the copies.
 */
@Injectable()
export class DictionaryRankingService {
  // 🏗 Dependency Injection

  public constructor(
    @InjectRepository(Lexeme)
    private readonly lexemeRepository: Repository<Lexeme>,
    @Inject(DictionaryFilteringService)
    private readonly filteringService: DictionaryFilteringService,
    private readonly analyticalIngestService: AnalyticalIngestService,
    private readonly querySqlPaginationService: QuerySqlPaginationService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Each path's page of ids, scores and total, even past the end. */
  public async rank(
    { filtering, pagination, path, sorts }: DictionaryRequest,
    paths: readonly DictionaryRequest["path"][],
  ): Promise<DictionaryPageRow[]> {
    const binder = new QuerySqlBinder();
    const { filter, latinScore, map, score } =
      await this.filteringService.prepare(
        filtering,
        binder,
        // Every path opens the same attributes.
        path.map(({ field }) => field),
      );
    const statement = await this.querySqlPaginationService.compilePage(
      {
        columns: { latin_score: () => latinScore, score: () => score },
        filter,
        page: {
          limit: pagination.size,
          offset: (pagination.page - 1) * pagination.size,
        },
        paths,
        sorting: this.sortingOf(sorts),
      },
      map,
      binder,
    );

    return this.analyticalIngestService.query<DictionaryPageRow>(
      this.lexemeRepository.manager.dataSource,
      statement,
      [...binder.parameters],
    );
  }

  /** The chosen sorts as the shared builder's, relevance when none sorts lemmas. */
  public sortingOf(sorts: readonly DictionarySort[]): QuerySqlSorting[] {
    const chosen = sorts.filter(({ field }) => SORT_KEYS.has(field));

    return (chosen.length > 0 ? chosen : DEFAULT_SORTS).flatMap(
      ({ field, order }) =>
        (SORT_KEYS.get(field) ?? []).map((key) => ({ field: key, order })),
    );
  }
}
