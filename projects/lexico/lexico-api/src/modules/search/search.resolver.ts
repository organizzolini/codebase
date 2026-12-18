import { Inject } from "@nestjs/common";
import { Args as Arguments, Query, Resolver } from "@nestjs/graphql";

import { GraphqlServerService } from "@codebase/interface";

import {
  SearchEnglishArguments,
  SearchLatinArguments,
} from "./modules/search-arguments/search-arguments.entities";
import { ENGLISH_SEARCH_RESULT_LIMIT } from "./modules/search-matching/search-matching.constants";
import { SearchMatchingService } from "./modules/search-matching/search-matching.service";
import {
  LexemeSearchConnection,
  LexemeSearchResult,
} from "./modules/search-results/search-results.entities";
import { SearchService } from "./search.service";

import type { Connection } from "@codebase/interface";

/**
 * GraphQL resolver exposing Latin and English dictionary search queries.
 */
@Resolver()
export class SearchResolver {
  // 🏗 Dependency Injection

  public constructor(
    @Inject(SearchService) private readonly searchService: SearchService,
    @Inject(SearchMatchingService)
    private readonly matchingService: SearchMatchingService,
    @Inject(GraphqlServerService)
    private readonly graphqlServerService: GraphqlServerService,
  ) {}

  // 🔎 Queries

  /**
   * Searches English definitions and translations using full-text and substring matching.
   */
  @Query(() => LexemeSearchConnection, {
    description: `Performs English definition and translation search with relevance ranking, returning at most the ${ENGLISH_SEARCH_RESULT_LIMIT} best-ranked lexemes.`,
    name: "searchEnglish",
  })
  public async searchEnglish(
    @Arguments() arguments_: SearchEnglishArguments,
  ): Promise<Connection<LexemeSearchResult>> {
    return this.graphqlServerService.mapConnection(
      await this.searchService.searchEnglish(arguments_.query, arguments_),
      (value) => this.matchingService.toLexemeSearchResult(value),
    );
  }

  /**
   * Searches Latin lemmas and inflected forms with enclitic parsing and fuzzy matching.
   */
  @Query(() => LexemeSearchConnection, {
    description:
      "Performs tiered Latin dictionary search across exact lemmas, inflected forms, prefixes, and fuzzy matches.",
    name: "searchLatin",
  })
  public async searchLatin(
    @Arguments() arguments_: SearchLatinArguments,
  ): Promise<Connection<LexemeSearchResult>> {
    return this.graphqlServerService.mapConnection(
      await this.searchService.searchLatin(arguments_.query, arguments_),
      (value) => this.matchingService.toLexemeSearchResult(value),
    );
  }

  // 🖋️ Mutations

  // 🔗 Relations
}
