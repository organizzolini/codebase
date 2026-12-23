import { Field, Float, Int, ObjectType } from "@nestjs/graphql";

import type { SkyPoint } from "../../skyfield.types";

// 🧬 Entities

/**
 * One active aspect between two plotted bodies.
 */
@ObjectType("SkyfieldAspect")
export class SkyfieldAspectEntity {
  @Field(() => String, {
    description: "Slug of one body.",
  })
  bodyASlug!: string;

  @Field(() => String, {
    description: "Slug of the other body.",
  })
  bodyBSlug!: string;

  @Field(() => String, {
    description: "major, minor, specialty, or compound.",
  })
  group!: string;

  @Field(() => Float, {
    description: "Angle between the two bodies in degrees.",
  })
  separationDegrees!: number;

  @Field(() => String, {
    description: "Lowercase slug of the aspect.",
  })
  slug!: string;
}

/**
 * One border between two constellations.
 */
@ObjectType("SkyfieldConstellationBoundary")
export class SkyfieldConstellationBoundaryEntity {
  @Field(() => String, {
    description: "Designation of the constellation on one side.",
  })
  firstConstellationId!: string;

  @Field(() => [[Float]], {
    description:
      "The border along right ascension and declination, as [hours, degrees] pairs.",
  })
  points!: SkyPoint[];

  @Field(() => String, {
    description: "Designation of the constellation on the other side.",
  })
  secondConstellationId!: string;

  @Field(() => Int, {
    description: "Order of this stretch among the pair's borders.",
  })
  sequence!: number;
}

/**
 * One segment of a constellation's figure.
 */
@ObjectType("SkyfieldConstellationSegment")
export class SkyfieldConstellationSegmentEntity {
  @Field(() => String, {
    description: "Three-letter IAU designation.",
  })
  designation!: string;

  @Field(() => [[Float]], {
    description:
      "Great circle from one star to the other, as [right ascension hours, declination degrees] pairs.",
  })
  points!: SkyPoint[];
}

/**
 * The highlighted ecliptic across the active season.
 */
@ObjectType("SkyfieldSeasonArc")
export class SkyfieldSeasonArcEntity {
  @Field(() => String, {
    description: "Hexadecimal color.",
  })
  color!: string;

  @Field(() => [[Float]], {
    description: "The arc, as [hours, degrees] pairs.",
  })
  points!: SkyPoint[];

  @Field(() => String, {
    description: "Lowercase slug of the season.",
  })
  slug!: string;
}

/**
 * One season's name on the wheel.
 */
@ObjectType("SkyfieldSeasonLabel")
export class SkyfieldSeasonLabelEntity {
  @Field(() => String, {
    description: "Hexadecimal color.",
  })
  color!: string;

  @Field(() => Boolean, {
    description: "Whether this season is the active one.",
  })
  isActive!: boolean;

  @Field(() => String, {
    description: "Name of the season.",
  })
  name!: string;

  @Field(() => [Float], {
    description: "Where the name sits, as [hours, degrees].",
  })
  point!: SkyPoint;

  @Field(() => String, {
    description: "Lowercase slug.",
  })
  slug!: string;
}

/**
 * One boundary across the ecliptic between two signs.
 */
@ObjectType("SkyfieldSignBoundary")
export class SkyfieldSignBoundaryEntity {
  @Field(() => [[Float]], {
    description:
      "A tick across the ecliptic, or a pie meridian, as [hours, degrees] pairs.",
  })
  points!: SkyPoint[];

  @Field(() => String, {
    description: "Slug of the sign starting at this boundary.",
  })
  sign!: string;
}

/**
 * Where one sign's glyph sits.
 */
@ObjectType("SkyfieldSignLabel")
export class SkyfieldSignLabelEntity {
  @Field(() => String, {
    description: "Which boundary the glyph sits beside: start or end.",
  })
  edge!: string;

  @Field(() => [Float], {
    description: "Where the glyph sits, as [hours, degrees].",
  })
  point!: SkyPoint;

  @Field(() => String, {
    description: "Slug of the sign.",
  })
  sign!: string;
}

/**
 * The perihelion or aphelion marker.
 */
@ObjectType("SkyfieldSolarApsis")
export class SkyfieldSolarApsisEntity {
  @Field(() => String, {
    description: "Hexadecimal color.",
  })
  color!: string;

  @Field(() => String, {
    description: "Label of the marker.",
  })
  name!: string;

  @Field(() => [Float], {
    description: "Where the marker sits, as [hours, degrees].",
  })
  point!: SkyPoint;

  @Field(() => String, {
    description: "perihelion or aphelion.",
  })
  slug!: string;
}

/**
 * One catalog star, colored as it is drawn.
 */
@ObjectType("SkyfieldStar")
export class SkyfieldStarEntity {
  @Field(() => String, {
    description: "Hexadecimal color the star is drawn in.",
  })
  color!: string;

  @Field(() => Float, {
    description: "B-V color index.",
  })
  colorIndex!: number;

  @Field(() => Float, {
    description: "Declination in degrees.",
  })
  declinationDegrees!: number;

  @Field(() => Int, {
    description: "Hipparcos catalog number.",
  })
  hipparcosNumber!: number;

  @Field(() => Float, {
    description: "Apparent visual magnitude.",
  })
  magnitude!: number;

  @Field(() => String, {
    description: "Proper name; null for a star without one.",
    nullable: true,
  })
  name?: null | string | undefined;

  @Field(() => Float, {
    description: "Right ascension in hours.",
  })
  rightAscensionHours!: number;
}

/**
 * One Wheel of the Year division.
 */
@ObjectType("SkyfieldWheelDivision")
export class SkyfieldWheelDivisionEntity {
  @Field(() => String, {
    description: "Hexadecimal color.",
  })
  color!: string;

  @Field(() => String, {
    description:
      "quarter for a solstice or equinox, eighth for a cross-quarter day.",
  })
  kind!: string;

  @Field(() => [Float], {
    description: "Where the label sits, as [hours, degrees].",
  })
  labelPoint!: SkyPoint;

  @Field(() => String, {
    description: "Name of the day.",
  })
  name!: string;

  @Field(() => [[Float]], {
    description: "The spoke across the ecliptic, as [hours, degrees] pairs.",
  })
  points!: SkyPoint[];

  @Field(() => String, {
    description: "Lowercase slug.",
  })
  slug!: string;
}

/**
 * The sky as equatorial coordinates; every curve's points are at most one degree apart.
 */
@ObjectType("SkyfieldSky")
export class SkyfieldSkyEntity {
  @Field(() => SkyfieldSeasonArcEntity, {
    description: "The active season's arc; null when no season is active.",
    nullable: true,
  })
  activeSeasonArc?: SkyfieldSeasonArcEntity | undefined;

  @Field(() => [SkyfieldAspectEntity], {
    description: "Requested aspects between the plotted bodies.",
  })
  aspects!: SkyfieldAspectEntity[];

  @Field(() => [SkyfieldConstellationBoundaryEntity], {
    description: "Every constellation border, whatever the query selects.",
  })
  constellationBoundaries!: SkyfieldConstellationBoundaryEntity[];

  @Field(() => [SkyfieldConstellationSegmentEntity], {
    description:
      "Figure segments of the selected constellations, whether or not lines are drawn.",
  })
  constellationSegments!: SkyfieldConstellationSegmentEntity[];

  @Field(() => [[Float]], {
    description:
      "The closed ecliptic as [hours, degrees] pairs; empty when not asked for.",
  })
  ecliptic!: SkyPoint[];

  @Field(() => [[[Float]]], {
    description: "Hexadecan ticks, each as [hours, degrees] pairs.",
  })
  hexadecans!: SkyPoint[][];

  @Field(() => Float, {
    description: "Local sidereal time the sky starts at, in degrees.",
  })
  localSiderealDegrees!: number;

  @Field(() => [SkyfieldSeasonLabelEntity], {
    description: "Season names, when intervals are asked for.",
  })
  seasonLabels!: SkyfieldSeasonLabelEntity[];

  @Field(() => [String], {
    description: "Designations of the constellations the query selects.",
  })
  selectedConstellations!: string[];

  @Field(() => Float, {
    description: "Seconds for one full turn at the requested drift speed.",
  })
  siderealPeriodSeconds!: number;

  @Field(() => [SkyfieldSignBoundaryEntity], {
    description: "Boundaries of the requested signs.",
  })
  signBoundaries!: SkyfieldSignBoundaryEntity[];

  @Field(() => [SkyfieldSignLabelEntity], {
    description: "Glyph places of the requested signs.",
  })
  signLabels!: SkyfieldSignLabelEntity[];

  @Field(() => [[[Float]]], {
    description: "Decan and half-sign ticks, each as [hours, degrees] pairs.",
  })
  signSubdivisions!: SkyPoint[][];

  @Field(() => [SkyfieldSolarApsisEntity], {
    description: "Perihelion and aphelion, when asked for.",
  })
  solarApsides!: SkyfieldSolarApsisEntity[];

  @Field(() => [SkyfieldStarEntity], {
    description:
      "Stars at or brighter than the faintest magnitude, brightest first.",
  })
  stars!: SkyfieldStarEntity[];

  @Field(() => [SkyfieldWheelDivisionEntity], {
    description: "Requested Wheel of the Year divisions.",
  })
  wheelDivisions!: SkyfieldWheelDivisionEntity[];
}
