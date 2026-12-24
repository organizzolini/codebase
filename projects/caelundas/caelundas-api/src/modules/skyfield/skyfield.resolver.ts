import { Args as Arguments, Query, Resolver } from "@nestjs/graphql";

import { SkyfieldInput } from "./modules/skyfield-input/skyfield-input.entities";
import { SkyfieldSkyService } from "./modules/skyfield-sky/skyfield-sky.service";
import { SkyfieldEntity } from "./skyfield.entities";

import type { GraphQLData } from "@codebase/interface";

/**
 * Serves the `skyfield` query.
 */
@Resolver()
export class SkyfieldResolver {
  // 🏗 Dependency Injection

  constructor(private readonly skyfieldSkyService: SkyfieldSkyService) {}

  // 🔎 Queries

  /**
   * The sky for a place and a moment.
   */
  @Query(() => SkyfieldEntity, {
    description:
      "The real sky for a place and a moment, as equatorial coordinates.",
    name: "skyfield",
  })
  public skyfield(
    @Arguments("input", { type: () => SkyfieldInput })
    input: GraphQLData<SkyfieldInput>,
  ): GraphQLData<SkyfieldEntity> {
    return this.skyfieldSkyService.findSkyfield(input);
  }

  // 🖋️ Mutations

  // 🔗 Relations
}
