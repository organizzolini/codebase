import { Inject } from "@nestjs/common";
import { Args as Arguments, Query, Resolver } from "@nestjs/graphql";

import { MeanderGroupsService } from "./meander-groups.service";
import { MEANDER_GROUPS_QUERY_DESCRIPTION } from "./modules/meander-group-tree/meander-group-tree.constants";
import {
  MeanderGroupEntity,
  MeanderGroupsArguments,
} from "./modules/meander-group-tree/meander-group-tree.entities";

import type { GraphQLData } from "@codebase/interface";

/** Serves the exact counts of the meanders, grouped. */
@Resolver(() => MeanderGroupEntity)
export class MeanderGroupsResolver {
  // 🏗 Dependency Injection

  constructor(
    @Inject(MeanderGroupsService)
    private readonly meanderGroupsService: MeanderGroupsService,
  ) {}

  // 🔎 Queries

  /** The groups of a filter's meanders, nested by level. */
  @Query(() => [MeanderGroupEntity], {
    description: MEANDER_GROUPS_QUERY_DESCRIPTION,
    name: "meanderGroups",
  })
  async meanderGroups(
    @Arguments({ type: () => MeanderGroupsArguments })
    arguments_: GraphQLData<MeanderGroupsArguments>,
  ): Promise<GraphQLData<MeanderGroupEntity>[]> {
    return this.meanderGroupsService.group(arguments_);
  }

  // 🖋️ Mutations

  // 🔗 Relations
}
