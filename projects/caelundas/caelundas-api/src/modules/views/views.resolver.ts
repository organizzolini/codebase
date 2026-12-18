import { Query, Resolver } from "@nestjs/graphql";

import { ViewEntity } from "./view.entities";
import { DEFAULT_VIEW_ID } from "./views.constants";
import { ViewsService } from "./views.service";

import type { GraphQLData } from "@codebase/interface";

/**
 * Serves the views queries.
 */
@Resolver()
export class ViewsResolver {
  // 🏗 Dependency Injection

  constructor(private readonly viewsService: ViewsService) {}

  // 🔎 Queries

  /**
   * The view the calendar opens on.
   */
  @Query(() => ViewEntity, {
    description:
      "The constant view the calendar opens on, written in tag keys, or null when no view matches the default id.",
    name: "defaultView",
    nullable: true,
  })
  public defaultView(): GraphQLData<ViewEntity> | null {
    return (
      this.viewsService.listViews().find(({ id }) => id === DEFAULT_VIEW_ID) ??
      null
    );
  }

  /**
   * The saved named queries.
   */
  @Query(() => [ViewEntity], {
    description:
      "The constant named filters the calendar offers, each written directly in tag keys.",
    name: "views",
  })
  public views(): GraphQLData<ViewEntity>[] {
    return this.viewsService.listViews();
  }

  // 🖋️ Mutations

  // 🔗 Relations
}
