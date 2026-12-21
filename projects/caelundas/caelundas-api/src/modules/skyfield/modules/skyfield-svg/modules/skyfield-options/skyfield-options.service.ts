import { Injectable } from "@nestjs/common";

import { DEFAULT_OPTIONS } from "../../../../skyfield.constants";

import type {
  EclipticStyle,
  LineStyle,
  ResolvedSkyfieldOptions,
  SkyfieldOptions,
} from "../../../../skyfield.types";

/**
 * Fills the options a caller left out with their defaults.
 */
@Injectable()
export class SkyfieldOptionsService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Fills the options that set how the sky looks with their defaults.
   */
  private fillAppearance(
    options: SkyfieldOptions,
  ): Pick<
    ResolvedSkyfieldOptions,
    | "backgroundBottomColor"
    | "backgroundTopColor"
    | "debug"
    | "faintestMagnitude"
    | "starScale"
  > {
    return {
      backgroundBottomColor:
        options.backgroundBottomColor ?? DEFAULT_OPTIONS.backgroundBottomColor,
      backgroundTopColor:
        options.backgroundTopColor ?? DEFAULT_OPTIONS.backgroundTopColor,
      debug: options.debug ?? DEFAULT_OPTIONS.debug,
      faintestMagnitude:
        options.faintestMagnitude ?? DEFAULT_OPTIONS.faintestMagnitude,
      starScale: options.starScale ?? DEFAULT_OPTIONS.starScale,
    };
  }

  /**
   * Fills the options that draw the ecliptic, and how, with their defaults.
   */
  private fillEcliptic(
    options: SkyfieldOptions,
  ): EclipticStyle & { ecliptic: boolean } {
    return {
      ecliptic: options.ecliptic ?? DEFAULT_OPTIONS.ecliptic,
      eclipticColor: options.eclipticColor ?? DEFAULT_OPTIONS.eclipticColor,
      eclipticOpacity:
        options.eclipticOpacity ?? DEFAULT_OPTIONS.eclipticOpacity,
      eclipticWidth: options.eclipticWidth ?? DEFAULT_OPTIONS.eclipticWidth,
    };
  }

  /**
   * Fills the options that set how the figures are stroked with their
   * defaults.
   */
  private fillLineStyle(options: SkyfieldOptions): LineStyle {
    return {
      lineColor: options.lineColor ?? DEFAULT_OPTIONS.lineColor,
      lineOpacity: options.lineOpacity ?? DEFAULT_OPTIONS.lineOpacity,
      lineWidth: options.lineWidth ?? DEFAULT_OPTIONS.lineWidth,
    };
  }

  /**
   * Fills the options that set what part of the sky shows, and how it moves,
   * with their defaults.
   */
  private fillView(
    options: SkyfieldOptions,
  ): Pick<
    ResolvedSkyfieldOptions,
    | "bottomAltitudeDegrees"
    | "fullDome"
    | "pixelsPerSecond"
    | "still"
    | "verticalFieldOfViewDegrees"
  > {
    return {
      bottomAltitudeDegrees:
        options.bottomAltitudeDegrees ?? DEFAULT_OPTIONS.bottomAltitudeDegrees,
      fullDome: options.fullDome ?? DEFAULT_OPTIONS.fullDome,
      pixelsPerSecond:
        options.pixelsPerSecond ?? DEFAULT_OPTIONS.pixelsPerSecond,
      still: options.still ?? DEFAULT_OPTIONS.still,
      verticalFieldOfViewDegrees:
        options.verticalFieldOfViewDegrees ??
        DEFAULT_OPTIONS.verticalFieldOfViewDegrees,
    };
  }

  // 🌎 Public Methods

  /**
   * Fills every option the caller left out with its default.
   */
  public withDefaults(options: SkyfieldOptions): ResolvedSkyfieldOptions {
    return {
      ...this.fillAppearance(options),
      ...this.fillView(options),
      ...this.fillLineStyle(options),
      ...this.fillEcliptic(options),
      aspects: options.aspects ?? [],
      bodies: options.bodies ?? [],
      constellationSegments: options.constellationSegments ?? [],
      height: options.height,
      latitudeDegrees: options.latitudeDegrees,
      localSiderealDegrees: options.localSiderealDegrees,
      showStars: options.showStars ?? DEFAULT_OPTIONS.showStars,
      signPie: options.signPie ?? DEFAULT_OPTIONS.signPie,
      signs: options.signs ?? [],
      signSubdivisions: options.signSubdivisions ?? {
        decans: false,
        halves: false,
      },
      stars: options.stars,
      wheel: options.wheel ?? {
        eighths: false,
        helios: false,
        hexadecans: false,
        quarters: false,
      },
      width: options.width,
    };
  }
}
