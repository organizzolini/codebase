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

  // 🖋️ Mutations

  // 🔗 Relations
}
