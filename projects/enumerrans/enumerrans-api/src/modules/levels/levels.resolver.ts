import { Args as Arguments, Query, Resolver } from "@nestjs/graphql";

import { QueryInput } from "@codebase/interface";

import { LevelsService } from "./levels.service";
import { LevelPageEntity } from "./modules/headings/headings.entities";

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
  @Query(() => LevelPageEntity, {
    description:
      "One page of headings: the filters of the group the path opens, counted within the query, with the metrics asked for.",
    name: "level",
  })
  public async level(
    @Arguments("query", { type: () => QueryInput })
    query: GraphQLData<QueryInput>,
    @Arguments("metrics", { nullable: true, type: () => [String] })
    metrics?: null | string[],
  ): Promise<GraphQLData<LevelPageEntity>> {
    return this.levelsService.level(query, metrics ?? []);
  }

  // 🖋️ Mutations

  // 🔗 Relations
}
