import { Inject } from "@nestjs/common";
import { Args as Arguments, Query, Resolver } from "@nestjs/graphql";

import { QueryInput } from "@codebase/interface";

import { DictionaryLemmaPageEntity } from "./dictionary-lemmas.entities";
import { DictionaryLemmasService } from "./dictionary-lemmas.service";

import type { GraphQLData } from "@codebase/interface";

/**
 * Serves the dictionary lemmas query.
 */
@Resolver()
export class DictionaryLemmasResolver {
  // 🏗 Dependency Injection

  public constructor(
    @Inject(DictionaryLemmasService)
    private readonly dictionaryLemmasService: DictionaryLemmasService,
  ) {}

  // 🔎 Queries

  /** One page of the lemmas the query matches. */
  @Query(() => DictionaryLemmaPageEntity, {
    description:
      "One page of the lemmas at the query's path, in the order of its sorts, with the parts selected.",
    name: "dictionaryLemmas",
  })
  public async dictionaryLemmas(
    @Arguments("query", { type: () => QueryInput })
    query: GraphQLData<QueryInput>,
  ): Promise<GraphQLData<DictionaryLemmaPageEntity>> {
    return this.dictionaryLemmasService.lemmas(query);
  }

  /** The same page for each of several opened paths. */
  @Query(() => [DictionaryLemmaPageEntity], {
    description:
      "What `dictionaryLemmas` answers for each opened path, in the paths' order: 1 to 32 different ones, all equally deep, with no `path` in the query. Several take at most 25,000 rows in all, their number times the page's size.",
    name: "dictionaryLemmasByPath",
  })
  public async dictionaryLemmasByPath(
    @Arguments("query", { type: () => QueryInput })
    query: GraphQLData<QueryInput>,
    @Arguments("paths", { type: () => [[String]] })
    paths: string[][],
  ): Promise<GraphQLData<DictionaryLemmaPageEntity>[]> {
    return this.dictionaryLemmasService.lemmasByPath(query, paths);
  }

  // 🖋️ Mutations

  // 🔗 Relations
}
