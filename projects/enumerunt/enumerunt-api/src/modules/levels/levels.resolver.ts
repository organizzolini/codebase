import { Args as Arguments, Query, Resolver } from "@nestjs/graphql";

import { LevelPage, QueryInput } from "@codebase/interface";

import { LevelsService } from "./levels.service";

import type { GraphQLData } from "@codebase/interface";

/**
 * Serves the level query.
 */
@Resolver()
export class LevelsResolver {
  // 🏗 Dependency Injection

  constructor(private readonly levelsService: LevelsService) {}

  // 🔎 Queries

  /** One page of the headings a query opens. */
  @Query(() => LevelPage, {
    description:
      "One page of headings: the filters of the group the path opens, counted within the query, with the metrics asked for.",
    name: "level",
  })
  public async level(
    @Arguments("query", { type: () => QueryInput })
    query: GraphQLData<QueryInput>,
    @Arguments("metrics", { nullable: true, type: () => [String] })
    metrics?: null | string[],
  ): Promise<GraphQLData<LevelPage>> {
    return this.levelsService.level(query, metrics ?? []);
  }

  // 🖋️ Mutations

  // 🔗 Relations
}
