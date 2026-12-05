import { Args as Arguments, Query, Resolver } from "@nestjs/graphql";

import { SkyfieldInput } from "./modules/options/skyfield-input.entities";
import { SkyfieldLegacyInput } from "./modules/options/skyfield-legacy-input.entities";
import { SkyfieldLegacyEntity } from "./skyfield-legacy.entities";
import { SkyfieldEntity } from "./skyfield.entities";
import { SkyfieldService } from "./skyfield.service";

/**
 * Serves the `skyfield` query and its deprecated legacy alias.
 */
@Resolver()
export class SkyfieldResolver {
  // 🏗 Dependency Injection

  constructor(private readonly skyfieldService: SkyfieldService) {}

  // 🔎 Queries

  /**
   * The deprecated alias of `skyfield`, for the deployed web.
   */
  @Query(() => SkyfieldLegacyEntity, {
    deprecationReason: "Use skyfield.",
    description:
      "The real stars as an animated SVG, drawn about the north celestial pole for a place and a window size.",
    name: "nightSky",
  })
  public legacy(
    @Arguments("input", { type: () => SkyfieldLegacyInput })
    input: SkyfieldLegacyInput,
  ): SkyfieldLegacyEntity {
    return this.skyfieldService.build(input);
  }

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
