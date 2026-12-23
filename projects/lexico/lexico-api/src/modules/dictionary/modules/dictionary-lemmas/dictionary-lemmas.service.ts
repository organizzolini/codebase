import { Inject, Injectable } from "@nestjs/common";

import { InjectRepository, Lexeme, type Repository } from "@codebase/lexico-db";

import { DictionaryFilterSqlService } from "../dictionary-filter-sql/dictionary-filter-sql.service";
import { DictionaryRequestsService } from "../dictionary-requests/dictionary-requests.service";
import { SCORE_FUZZY } from "../search/modules/search-matching/search-matching.constants";
import { SearchMatchingService } from "../search/modules/search-matching/search-matching.service";
import { SearchMatchSource } from "../search/modules/search-results/search-results.entities";

import { DictionaryRankingService } from "./modules/dictionary-ranking/dictionary-ranking.service";
import { DictionarySelectionService } from "./modules/dictionary-selection/dictionary-selection.service";

import type {
  DictionaryLemmaEntity,
  DictionaryLemmaPageEntity,
  DictionaryMatchEntity,
} from "./dictionary-lemmas.entities";
import type { DictionaryPageRow } from "./modules/dictionary-ranking/dictionary-ranking.types";
import type { GraphQLData, QueryInput } from "@codebase/interface";

/**
 * Pages the lemmas a query matches: ranked from the copies, then read from Postgres.
 */
@Injectable()
export class DictionaryLemmasService {
  // 🏗 Dependency Injection

  public constructor(
    @InjectRepository(Lexeme)
    private readonly lexemeRepository: Repository<Lexeme>,
    @Inject(DictionaryFilterSqlService)
    private readonly filterSqlService: DictionaryFilterSqlService,
    @Inject(DictionaryRequestsService)
    private readonly requestsService: DictionaryRequestsService,
    @Inject(DictionaryRankingService)
    private readonly rankingService: DictionaryRankingService,
    @Inject(DictionarySelectionService)
    private readonly selectionService: DictionarySelectionService,
    @Inject(SearchMatchingService)
    private readonly matchingService: SearchMatchingService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The enclitic of each lemma on the page that is a split host. */
  private async hostsOf(
    input: GraphQLData<QueryInput>,
    ids: string[],
  ): Promise<Map<string, string>> {
    const statement = this.filterSqlService.compileHosts(
      input.filtering ?? undefined,
      ids,
    );

    if (!statement) return new Map();

    const rows = await this.lexemeRepository.manager.query<
      { enclitic: string; lexeme_id: string }[]
    >(statement.sql, statement.parameters);

    return new Map(rows.map((row) => [row.lexeme_id, row.enclitic] as const));
  }

  /** The ranked rows as lemmas with their parts and matches. */
  private async lemmasOf(
    input: GraphQLData<QueryInput>,
    rows: readonly DictionaryPageRow[],
    selection: ReadonlySet<string>,
  ): Promise<GraphQLData<DictionaryLemmaEntity>[]> {
    const ids = rows.flatMap(({ id }) => (id === null ? [] : [id]));
    const lemmas = await this.selectionService.lemmasOf(ids, selection);
    const hosts = rows.some(({ score }) => score !== null)
      ? await this.hostsOf(input, ids)
      : new Map<string, string>();

    // A lemma deleted since the copies were made is left out.
    return rows.flatMap((row) => {
      const lemma = lemmas.get(String(row.id));

      return lemma
        ? [
            {
              ...lemma,
              match: this.matchOf(row, lemma.lemma, hosts.get(lemma.id)),
            },
          ]
        : [];
    });
  }

  /** How a scored row matched, or null for a row without a score. */
  private matchOf(
    { latin_score: latinScore, score }: DictionaryPageRow,
    lemma: string,
    host: string | undefined,
  ): GraphQLData<DictionaryMatchEntity> | null {
    if (score === null) return null;

    // Similar matches of any text score at most `SCORE_FUZZY`.
    const isLatin = latinScore === score || score <= SCORE_FUZZY;
    const source = isLatin
      ? this.matchingService.toLatinMatchSource(score)
      : this.matchingService.toEnglishMatchSource(score);

    return {
      distance:
        source === SearchMatchSource.FUZZY
          ? this.matchingService.fuzzyScoreToDistance(score)
          : null,
      enclitic:
        source === SearchMatchSource.ENCLITIC
          ? lemma.slice(1)
          : ((isLatin ? host : undefined) ?? null),
      source,
    };
  }

  // 🌎 Public Methods

  /**
   * The page of lemmas the query opens.
   * @throws a GraphQL error: NOT_FOUND for an unknown slug, BAD_USER_INPUT for an invalid query.
   */
  public async lemmas(
    input: GraphQLData<QueryInput>,
  ): Promise<GraphQLData<DictionaryLemmaPageEntity>> {
    const request = this.requestsService.read(input);
    const selection = this.selectionService.selectionOf(input);
    const rows = await this.rankingService.rank(
      input.filtering ?? undefined,
      request,
    );

    return {
      lemmas: await this.lemmasOf(input, rows, selection),
      pageInfo: {
        ...request.pagination,
        total: Number(rows[0]?.total ?? 0),
      },
    };
  }
}
