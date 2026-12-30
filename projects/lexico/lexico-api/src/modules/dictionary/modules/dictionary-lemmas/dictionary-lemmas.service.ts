import { Inject, Injectable } from "@nestjs/common";

import { QueryPathsService } from "@codebase/interface";

import { DictionaryTextService } from "../dictionary-filtering/modules/dictionary-text/dictionary-text.service";
import { DictionaryRequestsService } from "../dictionary-requests/dictionary-requests.service";
import {
  SCORE_FUZZY,
  SCORE_MEANING,
} from "../search-matching/search-matching.constants";
import { SearchMatchSource } from "../search-matching/search-matching.entities";
import { SearchMatchingService } from "../search-matching/search-matching.service";

import { DictionaryRankingService } from "./modules/dictionary-ranking/dictionary-ranking.service";
import { DictionarySelectionService } from "./modules/dictionary-selection/dictionary-selection.service";

import type { DictionaryFiltering } from "../dictionary-filtering/dictionary-filtering.types";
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
    @Inject(DictionaryTextService)
    private readonly textService: DictionaryTextService,
    @Inject(DictionaryRequestsService)
    private readonly requestsService: DictionaryRequestsService,
    @Inject(DictionaryRankingService)
    private readonly rankingService: DictionaryRankingService,
    @Inject(DictionarySelectionService)
    private readonly selectionService: DictionarySelectionService,
    @Inject(SearchMatchingService)
    private readonly matchingService: SearchMatchingService,
    private readonly queryPathsService: QueryPathsService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** How a scored row matched, or null for a row without a score. */
  private matchOf(
    { latin_score: latinScore, score }: DictionaryPageRow,
    lemma: string,
    host: string | undefined,
  ): GraphQLData<DictionaryMatchEntity> | null {
    if (score === null) return null;
    if (score <= SCORE_MEANING) {
      return {
        distance: null,
        enclitic: null,
        source: SearchMatchSource.MEANING,
      };
    }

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

  /** A page for each query, alike but for their paths. */
  private async pagesOf(
    inputs: readonly GraphQLData<QueryInput>[],
  ): Promise<GraphQLData<DictionaryLemmaPageEntity>[]> {
    const requests = inputs.map((input) => this.requestsService.read(input));
    const request = this.queryPathsService.firstOf(requests);
    const selection = this.selectionService.selectionOf(
      this.queryPathsService.firstOf(inputs),
    );
    const rows = await this.rankingService.rank(
      request,
      requests.map(({ path }) => path),
    );
    const toLemmas = await this.rankedLemmasOf(
      request.filtering,
      rows,
      selection,
    );

    return this.queryPathsService.rowsOf(rows, requests.length).map((own) => ({
      lemmas: toLemmas(own),
      pageInfo: {
        ...request.pagination,
        total: own[0]?.total ?? 0,
      },
    }));
  }

  /** Reads the ranked rows' lemmas, to give each page its own with their matches. */
  private async rankedLemmasOf(
    filtering: DictionaryFiltering | undefined,
    rows: readonly DictionaryPageRow[],
    selection: ReadonlySet<string>,
  ): Promise<
    (page: readonly DictionaryPageRow[]) => GraphQLData<DictionaryLemmaEntity>[]
  > {
    // Once each: a lemma may be on several paths' pages.
    const ids = [
      ...new Set(rows.flatMap(({ id }) => (id === null ? [] : [id]))),
    ];
    const lemmas = await this.selectionService.lemmasOf(ids, selection);
    const hosts = rows.some(({ score }) => score !== null)
      ? await this.textService.hostsOf(filtering, ids)
      : new Map<string, string>();

    // A lemma deleted since the copies were made is left out.
    return (page) =>
      page.flatMap((row) => {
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

  // 🌎 Public Methods

  /**
   * The page of lemmas the query opens.
   * @throws a GraphQL error: NOT_FOUND for an unknown slug, BAD_USER_INPUT for an invalid query.
   */
  public async lemmas(
    input: GraphQLData<QueryInput>,
  ): Promise<GraphQLData<DictionaryLemmaPageEntity>> {
    return this.queryPathsService.firstOf(await this.pagesOf([input]));
  }

  /**
   * What `lemmas` answers for each path, all ranked by one statement.
   * @throws as `lemmas` does, or BAD_USER_INPUT for bad paths.
   */
  public async lemmasByPath(
    input: GraphQLData<QueryInput>,
    paths: readonly (readonly string[])[],
  ): Promise<GraphQLData<DictionaryLemmaPageEntity>[]> {
    return this.pagesOf(this.queryPathsService.queriesOf(input, paths));
  }
}
