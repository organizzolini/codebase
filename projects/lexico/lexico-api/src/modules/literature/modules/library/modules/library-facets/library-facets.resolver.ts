import { Inject } from "@nestjs/common";
import { Args as Arguments, Query, Resolver } from "@nestjs/graphql";

import { FacetPage, QueryInput } from "@codebase/interface";

import { LibraryFacetsService } from "./library-facets.service";

import type { GraphQLData } from "@codebase/interface";

/**
 * Serves the library facet queries.
 */
@Resolver()
export class LibraryFacetsResolver {
  // 🏗 Dependency Injection

  constructor(
    @Inject(LibraryFacetsService)
    private readonly libraryFacetsService: LibraryFacetsService,
  ) {}

  // 🔎 Queries

  /** One page of the headings a query opens. */
  @Query(() => FacetPage, {
    description:
      "One page of headings: the values of the facet the path opens, with how many texts each holds, the metrics asked for, and the properties selected of what it stands for.",
    name: "libraryFacet",
  })
  public async libraryFacet(
    @Arguments("query", { type: () => QueryInput })
    query: GraphQLData<QueryInput>,
    @Arguments("metrics", { nullable: true, type: () => [String] })
    metrics?: null | string[],
  ): Promise<GraphQLData<FacetPage>> {
    return this.libraryFacetsService.facet(query, metrics ?? []);
  }

  /** The same page for each of several opened paths. */
  @Query(() => [FacetPage], {
    description:
      "What `libraryFacet` answers for each opened path, in the paths' order: 1 to 32 different ones, all equally deep, with no `path` in the query. Several take at most 25,000 rows in all, their number times the page's size.",
    name: "libraryFacetByPath",
  })
  public async libraryFacetByPath(
    @Arguments("query", { type: () => QueryInput })
    query: GraphQLData<QueryInput>,
    @Arguments("paths", { type: () => [[String]] })
    paths: string[][],
    @Arguments("metrics", { nullable: true, type: () => [String] })
    metrics?: null | string[],
  ): Promise<GraphQLData<FacetPage>[]> {
    return this.libraryFacetsService.facetByPath(query, paths, metrics ?? []);
  }

  // 🖋️ Mutations

  // 🔗 Relations
}
