import { BadRequestException, Injectable } from "@nestjs/common";
import { z } from "zod";

import { MILLISECONDS_PER_MINUTE } from "../../skyfield.constants";

import type { ParsedSkyfieldInput } from "./skyfield-input.types";

/**
 * Reads what a query asks for: checks it and fills what it left out.
 */
@Injectable()
export class SkyfieldInputService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * What a `skyfield` query may ask for. Lists are sorted and times floored
   * to the minute, so equal skies share a cache key.
   */
  private createInputSchema(): z.ZodType<ParsedSkyfieldInput> {
    return z.object({
      bodies: this.slugList(),
      constellations: this.slugList(["zodiac"]),
      faintestMagnitude: z.number().min(-2).max(12).default(6.5),
      longitudeDegrees: z.number().min(-360).max(360).default(-74),
      showStars: z.boolean().default(true),
      signPie: z.boolean().default(false),
      signs: this.slugList(),
      time: z
        .date()
        .default(() => new Date())
        .transform(
          (time) =>
            new Date(
              Math.floor(time.getTime() / MILLISECONDS_PER_MINUTE) *
                MILLISECONDS_PER_MINUTE,
            ),
        ),
      wheel: this.slugList(),
    });
  }

  /**
   * A sorted list of normalized slugs where `"none"` clears the selection.
   */
  private slugList(
    fallback: readonly string[] = [],
  ): z.ZodType<string[], string[] | undefined> {
    return z
      .array(z.string())
      .default([...fallback])
      .transform((names) => {
        const slugs = new Set(names.map((name) => this.toSlug(name)));

        slugs.delete("");

        return slugs.has("none") ? [] : [...slugs].toSorted();
      });
  }

  // 🌎 Public Methods

  /**
   * Checks a query's input, fills what it left out, and refuses the rest
   * with a message naming each field at fault.
   */
  public parse(input: unknown): ParsedSkyfieldInput {
    const result = this.createInputSchema().safeParse(input);

    if (!result.success) {
      throw new BadRequestException(z.prettifyError(result.error));
    }

    return result.data;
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
    slugs: readonly string[],
  ): string[] {
    const wanted = new Set(slugs);

    return constellations
      .filter(
        ({ isZodiac, name }) =>
          wanted.has("all") ||
          (isZodiac && wanted.has("zodiac")) ||
          wanted.has(this.toSlug(name)),
      )
      .map(({ designation }) => designation);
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
