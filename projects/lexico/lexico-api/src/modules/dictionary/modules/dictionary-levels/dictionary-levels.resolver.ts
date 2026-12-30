import { Inject } from "@nestjs/common";
import { Args as Arguments, Query, Resolver } from "@nestjs/graphql";

import { LevelPage, QueryInput } from "@codebase/interface";

import { DictionaryLevelsService } from "./dictionary-levels.service";

import type { GraphQLData } from "@codebase/interface";

/**
 * Serves the dictionary level query.
 */
@Resolver()
export class DictionaryLevelsResolver {
  // 🏗 Dependency Injection

  public constructor(
    @Inject(DictionaryLevelsService)
    private readonly dictionaryLevelsService: DictionaryLevelsService,
  ) {}

  // 🔎 Queries

  /** One page of the headings a query opens. */
  @Query(() => LevelPage, {
    description:
      "One page of headings: the options of the level the path opens, with how many lemmas each holds.",
    name: "dictionaryLevel",
  })
  public async dictionaryLevel(
    @Arguments("query", { type: () => QueryInput })
    query: GraphQLData<QueryInput>,
  ): Promise<GraphQLData<LevelPage>> {
    return this.dictionaryLevelsService.level(query);
  }

  /** The same page for each of several opened paths. */
  @Query(() => [LevelPage], {
    description:
      "What `dictionaryLevel` answers for each opened path, in the paths' order: 1 to 32 of them, all equally deep, with no `path` in the query.",
    name: "dictionaryLevelByPath",
  })
  public async dictionaryLevelByPath(
    @Arguments("query", { type: () => QueryInput })
    query: GraphQLData<QueryInput>,
    @Arguments("paths", { type: () => [[String]] })
    paths: string[][],
  ): Promise<GraphQLData<LevelPage>[]> {
    return this.dictionaryLevelsService.levelByPath(query, paths);
  }

  // 🖋️ Mutations

  // 🔗 Relations
}
