import { Query, Resolver } from "@nestjs/graphql";

import { EventsService } from "../events/events.service";
import { TagsService } from "../tags/tags.service";

import { ViewEntity } from "./view.entities";
import { DEFAULT_VIEW_ID } from "./views.constants";
import { ViewsService } from "./views.service";

/**
 * Serves the views queries, and their older preset names beside them.
 */
@Resolver()
export class ViewsResolver {
  // 🏗 Dependency Injection

  constructor(
    private readonly eventsService: EventsService,
    private readonly tagsService: TagsService,
    private readonly viewsService: ViewsService,
  ) {}

  // 🔏 Private Methods

  /**
   * The views the data can serve, in menu order.
   */
  private async resolveViews(): Promise<ViewEntity[]> {
    const index = await this.tagsService.index();

    return this.viewsService.resolve(
      await this.eventsService.findFacets({}, null, index),
    );
  }

  // 🔎 Queries

  /**
   * Deprecated: the default view under its older name.
   */
  @Query(() => ViewEntity, {
    deprecationReason: "Use defaultView.",
    description: "The view the calendar opens on.",
    name: "defaultPreset",
    nullable: true,
  })
  public async defaultPreset(): Promise<null | ViewEntity> {
    return this.defaultView();
  }

  /**
   * The view the calendar opens on.
   */
  @Query(() => ViewEntity, {
    description:
      "The view the calendar opens on, or null when the data has none of the tags it names.",
    name: "defaultView",
    nullable: true,
  })
  public async defaultView(): Promise<null | ViewEntity> {
    const views = await this.resolveViews();

    return views.find(({ id }) => id === DEFAULT_VIEW_ID) ?? null;
  }

  /**
   * Deprecated: the views under their older name.
   */
  @Query(() => [ViewEntity], {
    deprecationReason: "Use views.",
    description: "The named queries the calendar offers.",
    name: "presets",
  })
  public async presets(): Promise<ViewEntity[]> {
    return this.resolveViews();
  }

  /**
   * The saved named queries.
   */
  @Query(() => [ViewEntity], {
    description:
      "The named filters the calendar offers, resolved against the tags the data has: a view naming tags the data lacks applies to the ones it has, and one none of whose tags exist is left out.",
    name: "views",
  })
  public async views(): Promise<ViewEntity[]> {
    return this.resolveViews();
  }

  // 🖋️ Mutations

  // 🔗 Relations
}
