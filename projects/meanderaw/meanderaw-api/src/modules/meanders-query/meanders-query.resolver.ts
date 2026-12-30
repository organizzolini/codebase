import { Inject } from "@nestjs/common";
import { Args as Arguments, Query, Resolver } from "@nestjs/graphql";

import { QueryInput } from "@codebase/interface";

import { MeandersPageEntity } from "./meanders-query.entities";
import { MeandersQueryService } from "./meanders-query.service";

import type { GraphQLData } from "@codebase/interface";

/** Serves the `meanders` and `meandersByPath` queries. */
@Resolver(() => MeandersPageEntity)
export class MeandersQueryResolver {
  // 🏗 Dependency Injection

  constructor(
    @Inject(MeandersQueryService)
    private readonly meandersQueryService: MeandersQueryService,
  ) {}

  // 🔎 Queries

  /** One page of the query's headings or meanders. */
  @Query(() => MeandersPageEntity, {
    description:
      "One page of the meanders a query keeps, filtered by their attributes and sorted by their values, then Code; under a grouping, one page of headings until the path opens its last facet.",
    name: "meanders",
  })
  async meanders(
    @Arguments("query", { type: () => QueryInput })
    query: GraphQLData<QueryInput>,
  ): Promise<GraphQLData<MeandersPageEntity>> {
    return this.meandersQueryService.meanders(query);
  }

  /** The same page for each of several opened paths. */
  @Query(() => [MeandersPageEntity], {
    description:
      "What `meanders` answers for each opened path, in the paths' order: 1 to 32 different ones, all equally deep, with no `path` in the query. Several take at most 25,000 rows in all, their number times the page's size.",
    name: "meandersByPath",
  })
  async meandersByPath(
    @Arguments("query", { type: () => QueryInput })
    query: GraphQLData<QueryInput>,
    @Arguments("paths", { type: () => [[String]] })
    paths: string[][],
  ): Promise<GraphQLData<MeandersPageEntity>[]> {
    return this.meandersQueryService.meandersByPath(query, paths);
  }

  // 🖋️ Mutations

  // 🔗 Relations
}
