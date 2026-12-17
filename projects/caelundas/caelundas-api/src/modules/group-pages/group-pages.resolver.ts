import { Args as Arguments, Query, Resolver } from "@nestjs/graphql";

import {
  EventGroupPageNumberedEntity,
  EventGroupPagesArguments,
} from "./group-pages.entities";
import { GroupPagesReadService } from "./modules/group-pages-read/group-pages-read.service";

import type { GraphQLData } from "@codebase/interface";

/**
 * Serves the eventGroupPages query: the group tree one level at a time.
 */
@Resolver()
export class GroupPagesResolver {
  // 🏗 Dependency Injection

  constructor(private readonly groupPagesService: GroupPagesReadService) {}

  // 🔎 Queries

  /**
   * A page of groups for each parent asked for.
   */
  @Query(() => [EventGroupPageNumberedEntity], {
    description:
      "The group tree one level at a time: for each parent asked for, or the top level when none is, a page of its groups, each opened to the depth asked for with its next level or, when it is the last, its first page of events, and counting what extras asks for.",
    name: "eventGroupPages",
  })
  public async eventGroupPages(
    @Arguments({ type: () => EventGroupPagesArguments })
    query: GraphQLData<EventGroupPagesArguments>,
  ): Promise<GraphQLData<EventGroupPageNumberedEntity>[]> {
    return this.groupPagesService.read(query);
  }

  // 🖋️ Mutations

  // 🔗 Relations
}
