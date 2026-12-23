import { Inject, Injectable } from "@nestjs/common";

import { InjectRepository, Lexeme, type Repository } from "@codebase/lexico-db";
import { queryAnalytical } from "@codebase/persistence";

import { DictionaryFilterSqlService } from "../../../dictionary-filter-sql/dictionary-filter-sql.service";
import { analyticalValue } from "../../../dictionary-filter-sql/dictionary-filter-sql.utilities";
import { DictionaryRequestsService } from "../../../dictionary-requests/dictionary-requests.service";

import { ALPHABETICAL_EXPRESSION } from "./dictionary-ranking.constants";
import { orderOf } from "./dictionary-ranking.utilities";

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
    @Inject(DictionaryFilterSqlService)
    private readonly filterSqlService: DictionaryFilterSqlService,
    @Inject(DictionaryRequestsService)
    private readonly requestsService: DictionaryRequestsService,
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
    const compiled = await this.filterSqlService.compile(filtering);
    const parameters = [...compiled.parameters];
    const { conditions, joins } = this.requestsService.narrow(path, parameters);
    const where = conditions.length > 0 ? conditions.join(" and ") : "true";
    // A far page's offset is past 32 bits.
    const bigint = (value: number): string =>
      `cast(${analyticalValue(parameters, String(value))} as bigint)`;
    const limit = bigint(pagination.size);
    const offset = bigint((pagination.page - 1) * pagination.size);
    const order = orderOf(sorts);

    return queryAnalytical<DictionaryPageRow>(
      this.lexemeRepository.manager.dataSource,
      `with filtered as (${compiled.sql}), matched as (select lexemes.id, lexemes.lemma, lexemes.frequency, filtered.score, filtered.latin_score, ${ALPHABETICAL_EXPRESSION} as sort_lemma from filtered inner join lexemes as lexemes on lexemes.id = filtered.lexeme_id ${joins.join(" ")} where ${where}) select totals.total, page.id, page.score, page.latin_score from (select count(*) as total from matched) as totals left join (select * from matched order by ${order} limit ${limit} offset ${offset}) as page on true order by ${order}`,
      parameters,
    );
  }
}
