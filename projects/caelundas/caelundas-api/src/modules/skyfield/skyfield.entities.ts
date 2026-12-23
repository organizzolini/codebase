import { Field, Float, Int, ObjectType } from "@nestjs/graphql";

import { SkyfieldSkyEntity } from "./modules/skyfield-sky/skyfield-sky.entities";

// 🧬 Entities

/**
 * One celestial body placed on the skyfield at the requested moment.
 */
@ObjectType("SkyfieldBody")
export class SkyfieldBodyEntity {
  @Field(() => String, { description: "Color used to draw the body." })
  color!: string;

  @Field(() => Float, { description: "Geocentric declination in degrees." })
  declinationDegrees!: number;

  @Field(() => Float, {
    description: "Tropical ecliptic longitude in degrees.",
  })
  eclipticLongitudeDegrees!: number;

  @Field(() => String, { description: "Astronomical glyph for the body." })
  glyph!: string;

  @Field(() => String, { description: "Display name of the body." })
  name!: string;

  @Field(() => Float, { description: "Base SVG marker radius." })
  radius!: number;

  @Field(() => Float, { description: "Geocentric right ascension in hours." })
  rightAscensionHours!: number;

  @Field(() => Float, {
    description: "Degrees elapsed within the body's current tropical sign.",
  })
  signDegrees!: number;

  @Field(() => String, { description: "Current tropical zodiac sign name." })
  signName!: string;

  @Field(() => String, { description: "Lowercase slug for the body." })
  slug!: string;
}

/**
 * One catalog star belonging to a constellation's figure.
 */
@ObjectType("SkyfieldConstellationStar")
export class SkyfieldConstellationStarEntity {
  @Field(() => Float, { description: "B-V color index." })
  colorIndex!: number;

  @Field(() => Float, { description: "Declination in degrees." })
  declinationDegrees!: number;

  @Field(() => Int, { description: "Hipparcos catalog number." })
  hipparcosNumber!: number;

  @Field(() => Float, { description: "Apparent visual magnitude." })
  magnitude!: number;

  @Field(() => String, {
    description: "Proper name, such as Alcyone; null for a star without one.",
    nullable: true,
  })
  name!: null | string;

  @Field(() => Float, { description: "Right ascension in hours." })
  rightAscensionHours!: number;
}

/**
 * Summary metadata for a constellation, used by hover cards in the explorer.
 */
@ObjectType("SkyfieldConstellation")
export class SkyfieldConstellationEntity {
  @Field(() => Float, {
    description: "Magnitude of the brightest star in the constellation figure.",
    nullable: true,
  })
  brightestMagnitude?: number | undefined;

  @Field(() => String, { description: "Three-letter IAU designation." })
  designation!: string;

  @Field(() => Int, { description: "Number of segments in the figure." })
  edgeCount!: number;

  @Field(() => Float, {
    description: "Magnitude of the faintest star in the constellation figure.",
    nullable: true,
  })
  faintestMagnitude?: number | undefined;

  @Field(() => Boolean, {
    description:
      "Whether the constellation is one of the twelve zodiac figures.",
  })
  isZodiac!: boolean;

  @Field(() => String, { description: "Latin name of the constellation." })
  name!: string;

  @Field(() => Int, { description: "Count of distinct stars in the figure." })
  starCount!: number;

  @Field(() => [SkyfieldConstellationStarEntity], {
    description: "Distinct stars of the figure, sorted brightest first.",
  })
  stars!: SkyfieldConstellationStarEntity[];
}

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
  @Field(() => [SkyfieldBodyEntity], {
    description: "Requested celestial bodies and their sky positions.",
  })
  bodies!: SkyfieldBodyEntity[];

  @Field(() => [SkyfieldConstellationEntity], {
    description: "Metadata for every constellation in the skyfield catalog.",
  })
  constellations!: SkyfieldConstellationEntity[];

  @Field(() => SkyfieldMeasurementsEntity, {
    description:
      "What the build measured. Only the tuning view needs it: ask for it and it is returned, leave it out and it is not.",
  })
  measurements!: SkyfieldMeasurementsEntity;

  @Field(() => [SkyfieldConstellationStarEntity], {
    description:
      "Every star with a proper name, drawn or not, brightest first.",
  })
  namedStars!: SkyfieldConstellationStarEntity[];

  @Field(() => SkyfieldSkyEntity, {
    description:
      "The same sky as equatorial coordinates, for a reader that draws it itself.",
  })
  sky!: SkyfieldSkyEntity;

  @Field(() => String, {
    description: "The star field as a standalone, animated SVG document.",
  })
  svg!: string;
}
