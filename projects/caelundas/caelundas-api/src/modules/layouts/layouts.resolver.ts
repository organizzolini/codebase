import { Args as Arguments, Query, Resolver } from "@nestjs/graphql";

import { Layout } from "./layout.entities";
import { LayoutGridEntity, WindowsEntity } from "./layouts.entities";
import { WindowsArguments } from "./layouts.inputs";
import { LayoutsService } from "./layouts.service";
import { TimelineScale } from "./timeline-scale.entities";

/**
 * Serves what a layout draws, and the deprecated windows query beside it.
 */
@Resolver()
export class LayoutsResolver {
  // 🏗 Dependency Injection

  constructor(private readonly layoutsService: LayoutsService) {}

  // 🔎 Queries

  /**
   * What a layout draws beyond its days.
   */
  @Query(() => LayoutGridEntity, {
    description:
      "What a layout draws beyond its days, which the date rule of the filter sets: the length of a timeline column at its scale.",
    name: "layout",
  })
  public layout(
    @Arguments("layout", { type: () => Layout }) layout: Layout,
    @Arguments("scale", { nullable: true, type: () => TimelineScale })
    scale?: null | TimelineScale,
  ): LayoutGridEntity {
    return this.layoutsService.findGrid(layout, scale);
  }

  /**
   * Deprecated: the days a layout shows and the period to read events for.
   */
  @Query(() => WindowsEntity, {
    deprecationReason:
      "Set the date rule of the filter to the days shown, and read layout for the timeline's column length.",
    description:
      "The days a layout or a timeline scale shows around a day, and the period of events to read for them.",
    name: "windows",
  })
  public windows(@Arguments() args: WindowsArguments): WindowsEntity {
    return this.layoutsService.findWindows(args);
  }

  // 🖋️ Mutations

  // 🔗 Relations
}
