import { Field, ObjectType } from "@nestjs/graphql";

import { SkyfieldLegacyMeasurementsEntity } from "./modules/options/skyfield-legacy-measurements.entities";
import { SkyfieldEntity } from "./skyfield.entities";

// 🧬 Entities

/**
 * Deprecated alias of the skyfield for the deployed web, which still asks for
 * `NightSky`. A stacked pull request removes it.
 */
@ObjectType("NightSky")
export class SkyfieldLegacyEntity extends SkyfieldEntity {
  @Field(() => SkyfieldLegacyMeasurementsEntity, {
    description:
      "What the build measured. Only the tuning view needs it: ask for it and it is returned, leave it out and it is not.",
  })
  declare measurements: SkyfieldLegacyMeasurementsEntity;
}
