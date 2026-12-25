import { Inject, Injectable } from "@nestjs/common";

import { InjectRepository, Lexeme, type Repository } from "@codebase/lexico-db";
import {
  compilePage,
  queryAnalytical,
  QuerySqlBinder,
} from "@codebase/persistence";

import { DictionaryFilteringService } from "../../../dictionary-filtering/dictionary-filtering.service";

import { sortingOf } from "./dictionary-ranking.utilities";

import type { DictionaryRequest } from "../../../dictionary-requests/dictionary-requests.types";
import type { DictionaryPageRow } from "./dictionary-ranking.types";
import type { FilteringInput } from "@codebase/interface";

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
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** The page's ids, scores and total, even past the end. */
  public async rank(
    filtering: FilteringInput | undefined,
    { pagination, path, sorts }: DictionaryRequest,
  ): Promise<DictionaryPageRow[]> {
    const binder = new QuerySqlBinder();
    const { filter, latinScore, map, score } =
      await this.filteringService.prepare(
        filtering,
        binder,
        path.map(({ field }) => field),
      );
    const statement = await compilePage(
      {
        columns: { latin_score: () => latinScore, score: () => score },
        filter,
        page: {
          limit: pagination.size,
          offset: (pagination.page - 1) * pagination.size,
        },
        path,
        sorting: sortingOf(sorts),
      },
      map,
      binder,
    );

    return queryAnalytical<DictionaryPageRow>(
      this.lexemeRepository.manager.dataSource,
      statement,
      [...binder.parameters],
    );
  }
}
