import { Args as Arguments, Int, Query, Resolver } from "@nestjs/graphql";

import { NumberPageEntity } from "./number.entities";
import { NumberService } from "./number.service";

import type { GraphQLData } from "@codebase/interface";

/**
 * Serves the number query.
 */
@Resolver()
export class NumberResolver {
  // 🏗 Dependency Injection

  constructor(private readonly numberService: NumberService) {}

  // 🔎 Queries

  /** Everything one number's page shows. */
  @Query(() => NumberPageEntity, {
    description:
      "One number's page: its fields and tags, its divisors, its aliquot and quasi-aliquot sequences, and its partners. Values are Ints, since the ingest caps them at 2^31 - 1.",
    name: "number",
  })
  public async number(
    @Arguments("value", { type: () => Int }) value: number,
  ): Promise<GraphQLData<NumberPageEntity>> {
    return this.numberService.number(value);
  }

  // 🖋️ Mutations

  // 🔗 Relations
}
