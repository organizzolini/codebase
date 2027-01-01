import { Field, Float, InputType } from "@nestjs/graphql";

// 🧬 Entities

/**
 * What the sky holds. How it is drawn is the reader's own choice.
 */
@InputType()
export class SkyfieldInput {
  @Field(() => [String], {
    description:
      "Celestial bodies to place: body names such as sun or mars, or all or none. Defaults to none.",
    nullable: true,
  })
  bodies?: string[];

  @Field(() => [String], {
    description:
      "Constellations to select: names such as ursa_major, or all, zodiac or none. Defaults to the zodiac.",
    nullable: true,
  })
  constellations?: string[];

  @Field(() => Float, {
    description: "Faintest star returned, from -2 to 12. Defaults to 6.5.",
    nullable: true,
  })
  faintestMagnitude?: number;

  @Field(() => Float, {
    description:
      "Observer longitude, east positive, from -360 to 360. Defaults to -74.",
    nullable: true,
  })
  longitudeDegrees?: number;

  @Field(() => Boolean, {
    description: "Returns the catalog's stars. Defaults to true.",
    nullable: true,
  })
  showStars?: boolean;

  @Field(() => Boolean, {
    description:
      "Extends sign and wheel divisions across the entire sky like a pie.",
    nullable: true,
  })
  signPie?: boolean;

  @Field(() => [String], {
    description:
      "Zodiac signs to place along the ecliptic: sign names, all, decans, halves, a portion such as first_decan, or none. Defaults to none.",
    nullable: true,
  })
  signs?: string[];

  @Field(() => Date, {
    description:
      "The moment of the sky, to the minute, which sets its angle with the longitude. Defaults to now.",
    nullable: true,
  })
  time?: Date;

  @Field(() => [String], {
    description:
      "Wheel of the Year parts to place along the ecliptic: quarters, eighths, hexadecans, intervals, helios, all, or the active season's name.",
    nullable: true,
  })
  wheel?: string[];
}
