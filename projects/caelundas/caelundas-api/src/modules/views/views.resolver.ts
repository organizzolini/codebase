import { Inject } from "@nestjs/common";
import { Query, Resolver } from "@nestjs/graphql";

import { EventsService } from "../events/events.service";

import { PresetEntity } from "./preset.entities";
import { ViewEntity } from "./view.entities";
import { DEFAULT_PRESET_ID } from "./views.constants";
import { ViewsService } from "./views.service";

/**
 * Serves the views queries, and their preset names beside them.
 */
@Resolver()
export class ViewsResolver {
  // 🏗 Dependency Injection

  constructor(
    @Inject(EventsService) private readonly eventsService: EventsService,
    @Inject(ViewsService) private readonly viewsService: ViewsService,
  ) {}

  // 🔎 Queries

  /**
   * The preset the calendar opens on.
   */
  @Query(() => PresetEntity, {
    description:
      "The preset the calendar opens on, or null when the data has none of the tags it names.",
    name: "defaultPreset",
    nullable: true,
  })
  public async defaultPreset(): Promise<null | PresetEntity> {
    const presets = await this.presets();

    return presets.find(({ id }) => id === DEFAULT_PRESET_ID) ?? null;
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
    return this.defaultPreset();
  }

  /**
   * The named presets.
   */
  @Query(() => [PresetEntity], {
    description:
      "The named filters the calendar offers, resolved against the tags the data has: a preset naming tags the data lacks applies to the ones it has, and one none of whose tags exist is left out.",
    name: "presets",
  })
  public async presets(): Promise<PresetEntity[]> {
    return this.viewsService.resolve(await this.eventsService.findFacets());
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
    return this.presets();
  }
  // 🖋️ Mutations
  // 🔗 Relations
}
