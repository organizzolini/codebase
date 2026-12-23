import { Injectable } from "@nestjs/common";

import { DEFAULT_OPTIONS } from "../../../../skyfield.constants";

import type {
  BoundaryStyle,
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
   * Fills the options that draw the constellation borders, and how, with
   * their defaults.
   */
  private fillBoundaries(
    options: SkyfieldOptions,
  ): BoundaryStyle & { boundaries: boolean } {
    return {
      boundaries: options.boundaries ?? DEFAULT_OPTIONS.boundaries,
      boundaryColor: options.boundaryColor ?? DEFAULT_OPTIONS.boundaryColor,
      boundaryOpacity:
        options.boundaryOpacity ?? DEFAULT_OPTIONS.boundaryOpacity,
      boundaryWidth: options.boundaryWidth ?? DEFAULT_OPTIONS.boundaryWidth,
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
  private fillLineStyle(
    options: SkyfieldOptions,
  ): LineStyle & { lines: boolean } {
    return {
      lineColor: options.lineColor ?? DEFAULT_OPTIONS.lineColor,
      lineOpacity: options.lineOpacity ?? DEFAULT_OPTIONS.lineOpacity,
      lines: options.lines ?? DEFAULT_OPTIONS.lines,
      lineWidth: options.lineWidth ?? DEFAULT_OPTIONS.lineWidth,
    };
  }

  /**
   * Fills the options that overlay bodies, signs, and the wheel with their
   * defaults.
   */
  private fillOverlays(
    options: SkyfieldOptions,
  ): Pick<
    ResolvedSkyfieldOptions,
    "aspects" | "bodies" | "signPie" | "signs" | "signSubdivisions" | "wheel"
  > {
    return {
      aspects: options.aspects ?? [],
      bodies: options.bodies ?? [],
      signPie: options.signPie ?? DEFAULT_OPTIONS.signPie,
      signs: options.signs ?? [],
      signSubdivisions: options.signSubdivisions ?? {
        decans: false,
        halves: false,
      },
      wheel: options.wheel ?? {
        eighths: false,
        helios: false,
        hexadecans: false,
        quarters: false,
      },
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
      ...this.fillBoundaries(options),
      ...this.fillLineStyle(options),
      ...this.fillEcliptic(options),
      ...this.fillOverlays(options),
      constellationBoundaries: options.constellationBoundaries ?? [],
      constellationSegments: options.constellationSegments ?? [],
      height: options.height,
      latitudeDegrees: options.latitudeDegrees,
      localSiderealDegrees: options.localSiderealDegrees,
      showStars: options.showStars ?? DEFAULT_OPTIONS.showStars,
      stars: options.stars,
      width: options.width,
    };
  }
}
