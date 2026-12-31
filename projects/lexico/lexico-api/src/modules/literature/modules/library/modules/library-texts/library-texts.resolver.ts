import { Inject } from "@nestjs/common";
import { Args as Arguments, Query, Resolver } from "@nestjs/graphql";

import { QueryInput } from "@codebase/interface";

import { LibraryTextPageEntity } from "./library-texts.entities";
import { LibraryTextsService } from "./library-texts.service";

import type { GraphQLData } from "@codebase/interface";

/**
 * Serves the library texts queries.
 */
@Resolver()
export class LibraryTextsResolver {
  // 🏗 Dependency Injection

  constructor(
    @Inject(LibraryTextsService)
    private readonly libraryTextsService: LibraryTextsService,
  ) {}

  // 🔎 Queries

  /** One page of the texts the query matches. */
  @Query(() => LibraryTextPageEntity, {
    description:
      "One page of the readable texts at the query's path, in the order of its sorts and then by title, with the attributes selected.",
    name: "libraryTexts",
  })
  public async libraryTexts(
    @Arguments("query", { type: () => QueryInput })
    query: GraphQLData<QueryInput>,
  ): Promise<GraphQLData<LibraryTextPageEntity>> {
    return this.libraryTextsService.texts(query);
  }

  /** The same page for each of several opened paths. */
  @Query(() => [LibraryTextPageEntity], {
    description:
      "What `libraryTexts` answers for each opened path, in the paths' order: 1 to 32 different ones, all equally deep, with no `path` in the query. Several take at most 25,000 rows in all, their number times the page's size.",
    name: "libraryTextsByPath",
  })
  public async libraryTextsByPath(
    @Arguments("query", { type: () => QueryInput })
    query: GraphQLData<QueryInput>,
    @Arguments("paths", { type: () => [[String]] })
    paths: string[][],
  ): Promise<GraphQLData<LibraryTextPageEntity>[]> {
    return this.libraryTextsService.textsByPath(query, paths);
  }

  // 🖋️ Mutations

  // 🔗 Relations
}
