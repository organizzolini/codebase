import { Field, Float, Int, ObjectType } from "@nestjs/graphql";

import {
  SkyfieldSkyEntity,
  SkyfieldStarEntity,
} from "./modules/skyfield-sky/skyfield-sky.entities";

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

  @Field(() => Float, { description: "Base marker radius in pixels." })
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

  @Field(() => [SkyfieldStarEntity], {
    description: "Distinct stars of the figure, sorted brightest first.",
  })
  stars!: SkyfieldStarEntity[];
}

/**
 * The sky for a place and a moment.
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

  @Field(() => [SkyfieldStarEntity], {
    description:
      "Every star with a proper name, drawn or not, brightest first.",
  })
  namedStars!: SkyfieldStarEntity[];

  @Field(() => SkyfieldSkyEntity, {
    description: "The sky as equatorial coordinates.",
  })
  sky!: SkyfieldSkyEntity;
}
