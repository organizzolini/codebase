import { Inject } from "@nestjs/common";
import { Args as Arguments, Query, Resolver } from "@nestjs/graphql";

import { FacetPage, QueryInput } from "@codebase/interface";

import { DictionaryFacetsService } from "./dictionary-facets.service";

import type { GraphQLData } from "@codebase/interface";

/**
 * Serves the dictionary facet queries.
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

  /** The same page for each of several opened paths. */
  @Query(() => [FacetPage], {
    description:
      "What `dictionaryFacet` answers for each opened path, in the paths' order: 1 to 32 different ones, all equally deep, with no `path` in the query. Several take at most 25,000 rows in all, their number times the page's size.",
    name: "dictionaryFacetByPath",
  })
  public async dictionaryFacetByPath(
    @Arguments("query", { type: () => QueryInput })
    query: GraphQLData<QueryInput>,
    @Arguments("paths", { type: () => [[String]] })
    paths: string[][],
  ): Promise<GraphQLData<FacetPage>[]> {
    return this.dictionaryFacetsService.facetByPath(query, paths);
  }

  // 🖋️ Mutations

  // 🔗 Relations
}
