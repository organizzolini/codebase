import { Field, Float, Int, ObjectType } from "@nestjs/graphql";

// 🧬 Entities

/**
 * What building a skyfield measured, for the tuning view.
 */
@ObjectType("SkyfieldMeasurements")
export class SkyfieldMeasurementsEntity {
  @Field(() => Float)
  bottomAltitudeDegrees!: number;

  @Field(() => Boolean, {
    description:
      "Whether the field of view was cut to keep the pole off screen.",
  })
  fieldOfViewClamped!: boolean;

  @Field(() => Float)
  fieldOfViewLimitDegrees!: number;

  @Field(() => Float, {
    description: "Seconds for one full turn at the requested drift speed.",
  })
  periodSeconds!: number;

  @Field(() => Float, {
    description:
      "Pixels from the top edge up to the pole, the rotation center.",
  })
  poleDistanceAboveScreen!: number;

  @Field(() => Float, {
    description: "How many times faster than the real sky the backdrop turns.",
  })
  realTimeMultiple!: number;

  @Field(() => Int, { description: "Figure segments with any part drawn." })
  segmentsDrawn!: number;

  @Field(() => Int)
  starsDrawn!: number;

  @Field(() => Int)
  starsInCatalog!: number;

  @Field(() => Int)
  svgLength!: number;

  @Field(() => Float)
  topAltitudeDegrees!: number;

  @Field(() => Float)
  verticalFieldOfViewDegrees!: number;
}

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
