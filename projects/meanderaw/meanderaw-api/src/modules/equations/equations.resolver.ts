import { Inject } from "@nestjs/common";
import { Args as Arguments, Query, Resolver } from "@nestjs/graphql";

import { EQUATION_QUERY_DESCRIPTION } from "./equations.constants";
import { EquationsService } from "./equations.service";
import { EquationConditionEntity } from "./modules/equation-text/equation-text.entities";

import type { GraphQLData } from "@codebase/interface";

/** Serves the equation that defines a combined attribute. */
@Resolver(() => EquationConditionEntity)
export class EquationsResolver {
  // 🏗 Dependency Injection

  constructor(
    @Inject(EquationsService)
    private readonly equationsService: EquationsService,
  ) {}

  // 🔎 Queries

  /** What defines the attribute of a slug. */
  @Query(() => [EquationConditionEntity], {
    description: EQUATION_QUERY_DESCRIPTION,
    name: "equation",
    nullable: true,
  })
  async equation(
    @Arguments("attribute", {
      description: "The attribute's slug.",
      type: () => String,
    })
    attribute: string,
  ): Promise<GraphQLData<EquationConditionEntity>[] | null> {
    return this.equationsService.findBySlug(attribute);
  }

  // 🖋️ Mutations

  // 🔗 Relations
}
