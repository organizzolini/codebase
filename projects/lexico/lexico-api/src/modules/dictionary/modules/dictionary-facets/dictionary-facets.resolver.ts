import { Inject } from "@nestjs/common";
import { Args as Arguments, Query, Resolver } from "@nestjs/graphql";

import { FacetPage, QueryInput } from "@codebase/interface";

import { DictionaryFacetsService } from "./dictionary-facets.service";

import type { GraphQLData } from "@codebase/interface";

/**
 * Serves the dictionary facet query.
 */
@Resolver()
export class DictionaryFacetsResolver {
  // 🏗 Dependency Injection

  public constructor(
    @Inject(DictionaryFacetsService)
    private readonly dictionaryFacetsService: DictionaryFacetsService,
  ) {}

  // 🔎 Queries

  /** One page of the headings a query opens. */
  @Query(() => FacetPage, {
    description:
      "One page of headings: the options of the facet the path opens, with how many lemmas each holds.",
    name: "dictionaryFacet",
  })
  public async dictionaryFacet(
    @Arguments("query", { type: () => QueryInput })
    query: GraphQLData<QueryInput>,
  ): Promise<GraphQLData<FacetPage>> {
    return this.dictionaryFacetsService.facet(query);
  }

  // 🖋️ Mutations

  // 🔗 Relations
}
