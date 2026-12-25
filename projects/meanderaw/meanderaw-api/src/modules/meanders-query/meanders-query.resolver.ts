import { Inject } from "@nestjs/common";
import { Args as Arguments, Query, Resolver } from "@nestjs/graphql";

import { QueryInput } from "@codebase/interface";

import { MeandersPageEntity } from "./meanders-query.entities";
import { MeandersQueryService } from "./meanders-query.service";

import type { GraphQLData } from "@codebase/interface";

/** Serves the `meanders` query. */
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
      "One page of the meanders a query keeps, filtered by their attributes and sorted by their values, then Code; under a grouping, one page of headings until the path opens its last level.",
    name: "meanders",
  })
  async meanders(
    @Arguments("query", { type: () => QueryInput })
    query: GraphQLData<QueryInput>,
  ): Promise<GraphQLData<MeandersPageEntity>> {
    return this.meandersQueryService.meanders(query);
  }

  // 🖋️ Mutations

  // 🔗 Relations
}
