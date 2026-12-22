import { Args as Arguments, Query, Resolver } from "@nestjs/graphql";

import { SkyfieldCatalogService } from "./modules/skyfield-catalog/skyfield-catalog.service";
import { SkyfieldInput } from "./modules/skyfield-input/skyfield-input.entities";
import { SkyfieldEntity } from "./skyfield.entities";

import type { GraphQLData } from "@codebase/interface";

/**
 * Serves the `skyfield` query.
 */
@Resolver()
export class SkyfieldResolver {
  // 🏗 Dependency Injection

  constructor(
    private readonly skyfieldCatalogService: SkyfieldCatalogService,
  ) {}

  // 🔎 Queries

  /**
   * The skyfield for a place and a window size.
   */
  @Query(() => SkyfieldEntity, {
    description:
      "The real stars as an animated SVG, drawn about the north celestial pole for a place and a window size.",
    name: "skyfield",
  })
  public skyfield(
    @Arguments("input", { type: () => SkyfieldInput })
    input: GraphQLData<SkyfieldInput>,
  ): GraphQLData<SkyfieldEntity> {
    return this.skyfieldCatalogService.build(input);
  }

  // 🖋️ Mutations

  // 🔗 Relations
}
