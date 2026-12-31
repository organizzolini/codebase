import { Args as Arguments, Query, Resolver } from "@nestjs/graphql";

import { QueryInput, QueryPathsService } from "@codebase/interface";

import { NumbersPageEntity } from "./numbers.entities";
import { NumbersService } from "./numbers.service";

import type { GraphQLData } from "@codebase/interface";

/**
 * Serves the numbers and numbersByPath queries.
 */
@Resolver()
export class NumbersResolver {
  // 🏗 Dependency Injection

  constructor(
    private readonly numbersService: NumbersService,
    private readonly queryPathsService: QueryPathsService,
  ) {}

  // 🔎 Queries

  /** One page of the numbers the opened heading holds. */
  @Query(() => NumbersPageEntity, {
    description:
      "One page of the numbers at the query's path, in value order or ordered by a field, with the fields and tags selected; under a grouping, one page of headings, with the metrics asked for, until the path is as deep as the grouping.",
    name: "numbers",
  })
  public async numbers(
    @Arguments("query", { type: () => QueryInput })
    query: GraphQLData<QueryInput>,
    @Arguments("metrics", { nullable: true, type: () => [String] })
    metrics?: null | string[],
  ): Promise<GraphQLData<NumbersPageEntity>> {
    const pages = await this.numbersService.pages([query], metrics ?? []);

    return this.queryPathsService.firstOf(pages);
  }

  /** The same page for each of several opened paths. */
  @Query(() => [NumbersPageEntity], {
    description:
      "What `numbers` answers for each opened path, in the paths' order: 1 to 32 different ones, all equally deep, with no `path` in the query. Several take at most 25,000 rows in all, their number times the page's size.",
    name: "numbersByPath",
  })
  public async numbersByPath(
    @Arguments("query", { type: () => QueryInput })
    query: GraphQLData<QueryInput>,
    @Arguments("paths", { type: () => [[String]] })
    paths: string[][],
    @Arguments("metrics", { nullable: true, type: () => [String] })
    metrics?: null | string[],
  ): Promise<GraphQLData<NumbersPageEntity>[]> {
    return this.numbersService.pages(
      this.queryPathsService.queriesOf(query, paths),
      metrics ?? [],
    );
  }

  // 🖋️ Mutations

  // 🔗 Relations
}
