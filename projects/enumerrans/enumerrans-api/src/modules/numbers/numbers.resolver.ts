import { Args as Arguments, Query, Resolver } from "@nestjs/graphql";

import { QueryInput } from "@codebase/interface";

import { NumbersPageEntity } from "./numbers.entities";
import { NumbersService } from "./numbers.service";

import type { GraphQLData } from "@codebase/interface";

/**
 * Serves the numbers query.
 */
@Resolver()
export class NumbersResolver {
  // 🏗 Dependency Injection

  constructor(private readonly numbersService: NumbersService) {}

  // 🔎 Queries

  /** One page of the numbers the opened heading holds. */
  @Query(() => NumbersPageEntity, {
    description:
      "One page of the numbers at the query's path, in value order or ordered by a field, with the fields and tags selected.",
    name: "numbers",
  })
  public async numbers(
    @Arguments("query", { type: () => QueryInput })
    query: GraphQLData<QueryInput>,
  ): Promise<GraphQLData<NumbersPageEntity>> {
    return this.numbersService.numbers(query);
  }

  // 🖋️ Mutations

  // 🔗 Relations
}
