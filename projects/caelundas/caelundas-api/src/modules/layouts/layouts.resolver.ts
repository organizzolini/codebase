import { Args as Arguments, Query, Resolver } from "@nestjs/graphql";

import { Layout } from "./layout.entities";
import { LayoutGridEntity } from "./layouts.entities";
import { LayoutsService } from "./layouts.service";
import { TimelineScale } from "./timeline-scale.entities";

import type { GraphQLData } from "../../caelundas-api.types";

/**
 * Serves what a layout draws.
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
  ): GraphQLData<LayoutGridEntity> {
    return this.layoutsService.findGrid(layout, scale);
  }

  // 🖋️ Mutations

  // 🔗 Relations
}
