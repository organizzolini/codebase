import { Field, ObjectType } from "@nestjs/graphql";

import { SkyfieldMeasurementsEntity } from "./modules/options/skyfield-measurements.entities";

// 🧬 Entities

/**
 * The skyfield as a standalone animated SVG.
 */
@ObjectType("Skyfield")
export class SkyfieldEntity {
  @Field(() => SkyfieldMeasurementsEntity, {
    description:
      "What the build measured. Only the tuning view needs it: ask for it and it is returned, leave it out and it is not.",
  })
  measurements!: SkyfieldMeasurementsEntity;

  @Field(() => String, {
    description: "The star field as a standalone, animated SVG document.",
  })
  svg!: string;
}
