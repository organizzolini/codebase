import { Inject } from "@nestjs/common";
import { Args as Arguments, Query, Resolver } from "@nestjs/graphql";

import { SkyfieldInput } from "./modules/options/skyfield-input.entities";
import { SkyfieldEntity } from "./skyfield.entities";
import { SkyfieldService } from "./skyfield.service";

/**
 * Serves the `skyfield` query.
 */
@Resolver()
export class SkyfieldResolver {
  // 🏗 Dependency Injection

  constructor(
    @Inject(SkyfieldService) private readonly skyfieldService: SkyfieldService,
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
    @Arguments("input", { type: () => SkyfieldInput }) input: SkyfieldInput,
  ): SkyfieldEntity {
    return this.skyfieldService.build(input);
  }

  // 🖋️ Mutations

  // 🔗 Relations
}
