import { BadRequestException, Injectable } from "@nestjs/common";
import { z } from "zod";

import {
  COLOR_DIGITS_PATTERN,
  DEFAULT_OPTIONS,
  MAXIMUM_SIZE_PIXELS,
  MILLISECONDS_PER_MINUTE,
  SIZE_BUCKET_PIXELS,
} from "../../skyfield.constants";
import { SkyfieldColorsService } from "../skyfield-colors/skyfield-colors.service";

import type {
  ConstellationBoundaryLine,
  ConstellationSegment,
  ParsedSkyfieldInput,
} from "../../skyfield.types";

/**
 * Reads what a query asks for: checks it, fills what it left out, and snaps
 * it to the input a sky is really drawn from.
 */
@Injectable()
export class SkyfieldInputService {
  // 🏗 Dependency Injection

  constructor(private readonly skyfieldColorsService: SkyfieldColorsService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * A color of three or six hexadecimal digits, read as lowercase `#rrggbb`.
   */
  private color(fallback: string): z.ZodType<string, string | undefined> {
    return z
      .string()
      .regex(COLOR_DIGITS_PATTERN)
      .optional()
      .transform((value) =>
        this.skyfieldColorsService.readColor(value, fallback),
      );
  }

  /**
   * What a `skyfield` query may ask for, each limit the one the web app's
   * link applied, and each default the builder's.
   */
  private createInputSchema(): z.ZodType<ParsedSkyfieldInput> {
    const opacity = z.number().min(0).max(1);
    const strokeWidth = z.number().min(0).max(10);

    return z.object({
      aspects: this.slugList(),
      backgroundBottomColor: this.color(DEFAULT_OPTIONS.backgroundBottomColor),
      backgroundTopColor: this.color(DEFAULT_OPTIONS.backgroundTopColor),
      bodies: this.slugList(),
      bottomAltitudeDegrees: z
        .number()
        .min(-45)
        .max(89)
        .default(DEFAULT_OPTIONS.bottomAltitudeDegrees),
      boundaries: z.boolean().default(DEFAULT_OPTIONS.boundaries),
      boundaryColor: this.color(DEFAULT_OPTIONS.boundaryColor),
      boundaryOpacity: opacity.default(DEFAULT_OPTIONS.boundaryOpacity),
      boundaryWidth: strokeWidth.default(DEFAULT_OPTIONS.boundaryWidth),
      constellations: this.slugList(["zodiac"]),
      debug: z.boolean().default(DEFAULT_OPTIONS.debug),
      ecliptic: z.boolean().default(DEFAULT_OPTIONS.ecliptic),
      eclipticColor: this.color(DEFAULT_OPTIONS.eclipticColor),
      eclipticOpacity: opacity.default(DEFAULT_OPTIONS.eclipticOpacity),
      eclipticWidth: strokeWidth.default(DEFAULT_OPTIONS.eclipticWidth),
      faintestMagnitude: z
        .number()
        .min(-2)
        .max(12)
        .default(DEFAULT_OPTIONS.faintestMagnitude),
      fullDome: z.boolean().default(DEFAULT_OPTIONS.fullDome),
      height: z.number().int().min(1).max(MAXIMUM_SIZE_PIXELS),
      latitudeDegrees: z.number().gt(0).max(90).default(90),
      lineColor: this.color(DEFAULT_OPTIONS.lineColor),
      lineOpacity: opacity.default(DEFAULT_OPTIONS.lineOpacity),
      lines: z.boolean().default(DEFAULT_OPTIONS.lines),
      lineWidth: strokeWidth.default(DEFAULT_OPTIONS.lineWidth),
      longitudeDegrees: z.number().min(-360).max(360).default(-74),
      pixelsPerSecond: z
        .number()
        .positive()
        .max(1000)
        .default(DEFAULT_OPTIONS.pixelsPerSecond),
      showStars: z.boolean().default(DEFAULT_OPTIONS.showStars),
      signPie: z.boolean().default(DEFAULT_OPTIONS.signPie),
      signs: this.slugList(),
      starScale: z
        .number()
        .positive()
        .max(10)
        .default(DEFAULT_OPTIONS.starScale),
      still: z.boolean().default(DEFAULT_OPTIONS.still),
      time: z.date().default(() => new Date()),
      verticalFieldOfViewDegrees: z
        .number()
        .positive()
        .max(90)
        .default(DEFAULT_OPTIONS.verticalFieldOfViewDegrees),
      wheel: this.slugList(),
      width: z.number().int().min(1).max(MAXIMUM_SIZE_PIXELS),
    });
  }

  /**
   * Whether the query's wanted slugs select a constellation.
   */
  private isSelected(
    wanted: ReadonlySet<string>,
    { name, zodiac }: Readonly<{ name: string; zodiac: boolean }>,
  ): boolean {
    return (
      wanted.has("all") ||
      (zodiac && wanted.has("zodiac")) ||
      wanted.has(this.toSlug(name))
    );
  }

  /**
   * A list of normalized slugs where `"none"` clears the selection.
   */
  private slugList(
    fallback: readonly string[] = [],
  ): z.ZodType<string[], string[] | undefined> {
    return z
      .array(z.string())
      .default([...fallback])
      .transform((names) => {
        const slugs = names
          .map((name) => this.toSlug(name))
          .filter((name) => name !== "");

        return slugs.includes("none") ? [] : slugs;
      });
  }

  // 🌎 Public Methods

  /**
   * Checks a query's input, fills what it left out, and refuses what the
   * builder cannot draw with a message naming each field at fault.
   */
  public parse(input: unknown): ParsedSkyfieldInput {
    const result = this.createInputSchema().safeParse(input);

    if (!result.success) {
      throw new BadRequestException(z.prettifyError(result.error));
    }

    return result.data;
  }

  /**
   * The borders the query asks for: those of each selected constellation.
   */
  public selectConstellationBoundaries(
    boundaries: readonly ConstellationBoundaryLine[],
    names: readonly string[],
  ): ConstellationBoundaryLine[] {
    const wanted = new Set(names);

    return boundaries.filter(
      ({ first, second }) =>
        this.isSelected(wanted, first) || this.isSelected(wanted, second),
    );
  }

  /**
   * The designations selected: all, the zodiac's twelve, or those named.
   */
  public selectConstellations(
    constellations: readonly Readonly<{
      designation: string;
      isZodiac: boolean;
      name: string;
    }>[],
    names: readonly string[],
  ): string[] {
    const wanted = new Set(names);

    return constellations
      .filter(({ isZodiac, name }) =>
        this.isSelected(wanted, { name, zodiac: isZodiac }),
      )
      .map(({ designation }) => designation);
  }

  /**
   * The figure segments the query asks for: those of each selected constellation.
   */
  public selectConstellationSegments(
    segments: readonly ConstellationSegment[],
    names: readonly string[],
  ): ConstellationSegment[] {
    const wanted = new Set(names);

    return segments.filter((segment) => this.isSelected(wanted, segment));
  }

  /**
   * The input a request is drawn from, snapped so equal skies share a cache key.
   */
  public snap(input: ParsedSkyfieldInput): ParsedSkyfieldInput {
    const bucket = (pixels: number): number =>
      Math.ceil(pixels / SIZE_BUCKET_PIXELS) * SIZE_BUCKET_PIXELS;

    return {
      ...input,
      aspects: [...new Set(input.aspects)].toSorted(),
      bodies: [...new Set(input.bodies)].toSorted(),
      constellations: [...new Set(input.constellations)].toSorted(),
      height: bucket(input.height),
      signs: [...new Set(input.signs)].toSorted(),
      time: new Date(
        Math.floor(input.time.getTime() / MILLISECONDS_PER_MINUTE) *
          MILLISECONDS_PER_MINUTE,
      ),
      width: bucket(input.width),
    };
  }

  /**
   * A constellation's name as a query writes it: lower case, without diacritics,
   * with spaces and hyphens as underscores, so `Boötes` is `bootes`.
   */
  public toSlug(name: string): string {
    return name
      .normalize("NFD")
      .replaceAll(/\p{Diacritic}/gu, "")
      .trim()
      .toLowerCase()
      .replaceAll(/[\s-]+/gu, "_");
  }
}
