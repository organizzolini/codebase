// Stars are the HYG v4.1 database (CC BY-SA 4.0), stored by caelundas-cli to
// magnitude 6.5 and declination -45 degrees or north. Keep its license and
// credit to David Nash and the HYG contributors. The constellation figures and
// borders are d3-celestial's (BSD-3-Clause, Olaf Frohn).

import { Injectable } from "@nestjs/common";

import { SkyfieldColorsService } from "../skyfield-colors/skyfield-colors.service";

import { SkyfieldAlmanacService } from "./modules/skyfield-almanac/skyfield-almanac.service";
import { SkyfieldBoundariesService } from "./modules/skyfield-boundaries/skyfield-boundaries.service";
import { SkyfieldEclipticService } from "./modules/skyfield-ecliptic/skyfield-ecliptic.service";
import { SkyfieldLinesService } from "./modules/skyfield-lines/skyfield-lines.service";
import { SkyfieldOptionsService } from "./modules/skyfield-options/skyfield-options.service";
import { SkyfieldStarsService } from "./modules/skyfield-stars/skyfield-stars.service";
import { SkyfieldViewService } from "./modules/skyfield-view/skyfield-view.service";

import type {
  Motion,
  RenderedStar,
  ResolvedSkyfieldOptions,
  Skyfield,
  SkyfieldOptions,
  SkyGeometry,
  Viewport,
} from "../../skyfield.types";

/**
 * Builds the skyfield's SVG from the services that frame, draw and color
 * its parts.
 */
@Injectable()
export class SkyfieldSvgService {
  // 🏗 Dependency Injection

  constructor(
    private readonly skyfieldAlmanacService: SkyfieldAlmanacService,
    private readonly skyfieldBoundariesService: SkyfieldBoundariesService,
    private readonly skyfieldColorsService: SkyfieldColorsService,
    private readonly skyfieldEclipticService: SkyfieldEclipticService,
    private readonly skyfieldLinesService: SkyfieldLinesService,
    private readonly skyfieldOptionsService: SkyfieldOptionsService,
    private readonly skyfieldStarsService: SkyfieldStarsService,
    private readonly skyfieldViewService: SkyfieldViewService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Joins the definitions, ground, spinning star group and overlay into one
   * SVG.
   */
  private assemble(parts: {
    bodies: string;
    geometry: SkyGeometry;
    /** The figures, drawn beneath the stars. */
    lines: string;
    motion: Motion;
    options: ResolvedSkyfieldOptions;
    rendered: readonly RenderedStar[];
    viewport: Viewport;
  }): string {
    const { bodies, geometry, lines, motion, options, rendered, viewport } =
      parts;
    const spin = options.still
      ? ""
      : this.formatSpin(options.localSiderealDegrees, motion.periodSeconds);
    const start = `rotate(${(-options.localSiderealDegrees).toFixed(3)})`;
    const sky = `${spin}${lines}${this.skyfieldStarsService.formatGlowGroup(rendered)}${this.skyfieldStarsService.formatStarGroups(rendered)}${bodies}`;

    const cameraAttributes = options.fullDome
      ? ` data-skyfield-camera="" data-skyfield-scale="${geometry.scale.toFixed(3)}"`
      : "";
    const spinAttributes = options.fullDome
      ? ` data-skyfield-spin="" data-skyfield-lst="${options.localSiderealDegrees.toFixed(3)}"`
      : "";

    const fullDomeStyle = options.fullDome
      ? "<style>[data-layer] polyline,[data-layer] circle,[data-constellation] polyline{vector-effect:non-scaling-stroke}</style>"
      : "";

    return (
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewport.viewBox}" ` +
      `preserveAspectRatio="${viewport.aspectRatio}" role="img" ` +
      `aria-label="Slowly rotating star field">${fullDomeStyle}${this.skyfieldColorsService.formatSkyDefinitions(options.backgroundTopColor, options.backgroundBottomColor)}${
        viewport.ground
      }<g${cameraAttributes} transform="translate(${geometry.poleX} ${geometry.poleY.toFixed(1)})"><g${spinAttributes}${options.still ? ` transform="${start}"` : ""}>${sky}</g></g>${
        viewport.overlay
      }</svg>`
    );
  }

  /**
   * Formats background sky overlays (map boundary, ecliptic, signs, wheel of the year, constellations).
   */
  private formatBackgroundLayers(
    geometry: SkyGeometry,
    resolved: ResolvedSkyfieldOptions,
  ): { lines: string; segmentsDrawn: number } {
    const lines = this.skyfieldLinesService.formatConstellationLines(
      geometry,
      resolved.constellationSegments,
      { ...resolved, interactive: resolved.fullDome },
    );
    const mapBoundary = resolved.fullDome
      ? this.skyfieldEclipticService.formatMapBoundary(geometry, resolved)
      : "";
    const eclipticMarkup = resolved.ecliptic
      ? this.skyfieldEclipticService.formatEcliptic(geometry, resolved)
      : "";
    const constellationBorders =
      this.skyfieldBoundariesService.formatBoundaries(
        geometry,
        resolved.constellationBoundaries,
        resolved,
      );
    const signBoundaries = this.skyfieldEclipticService.formatSignBoundaries(
      geometry,
      resolved,
    );
    const signSubdivisions = this.skyfieldAlmanacService.formatSignSubdivisions(
      geometry,
      resolved.signSubdivisions,
    );
    const wheel = this.skyfieldAlmanacService.formatWheelOfTheYear(
      geometry,
      resolved.wheel,
      resolved.signPie,
    );

    return {
      lines: `${mapBoundary}${eclipticMarkup}${constellationBorders}${signBoundaries}${signSubdivisions}${wheel}${lines.markup}`,
      segmentsDrawn: lines.segmentsDrawn,
    };
  }

  /**
   * Formats foreground celestial layers (aspects and body markers).
   */
  private formatForegroundLayers(
    geometry: SkyGeometry,
    resolved: ResolvedSkyfieldOptions,
  ): string {
    const aspects = this.skyfieldEclipticService.formatAspects(
      geometry,
      resolved.aspects,
    );
    const bodies = this.skyfieldEclipticService.formatBodies(
      geometry,
      resolved.bodies,
    );

    return `${aspects}${bodies}`;
  }

  /**
   * Facing north the sky turns counterclockwise, which is a negative angle in
   * SVG. It starts at minus the local sidereal time.
   */
  private formatSpin(
    localSiderealDegrees: number,
    periodSeconds: number,
  ): string {
    return (
      '<animateTransform attributeName="transform" type="rotate" ' +
      `from="${(-localSiderealDegrees).toFixed(3)}" ` +
      `to="${(-localSiderealDegrees - 360).toFixed(3)}" ` +
      `dur="${periodSeconds.toFixed(1)}s" repeatCount="indefinite"/>`
    );
  }

  // 🌎 Public Methods

  /**
   * Builds the sky for a place and moment; the stars turn as one group
   * about the celestial pole.
   */
  public build(options: SkyfieldOptions): Omit<Skyfield, "sky"> {
    const resolved = this.skyfieldOptionsService.withDefaults(options);
    const geometry = this.skyfieldViewService.computeGeometry(resolved);
    const { inCatalog, rendered } = this.skyfieldStarsService.select(
      geometry,
      resolved,
    );
    const motion = this.skyfieldViewService.computeMotion(geometry, resolved);
    const viewport = this.skyfieldViewService.buildViewport(geometry, resolved);
    const background = this.formatBackgroundLayers(geometry, resolved);
    const bodies = this.formatForegroundLayers(geometry, resolved);
    const svg = this.assemble({
      bodies,
      geometry,
      lines: background.lines,
      motion,
      options: resolved,
      rendered,
      viewport,
    });

    return {
      bodies: [...resolved.bodies],
      constellations: [],
      measurements: {
        bottomAltitudeDegrees: resolved.bottomAltitudeDegrees,
        fieldOfViewClamped: geometry.fieldOfView.clamped,
        fieldOfViewLimitDegrees: geometry.fieldOfView.limitDegrees,
        periodSeconds: motion.periodSeconds,
        poleDistanceAboveScreen: -geometry.poleY,
        realTimeMultiple: motion.realTimeMultiple,
        segmentsDrawn: background.segmentsDrawn,
        starsDrawn: rendered.length,
        starsInCatalog: inCatalog,
        svgLength: svg.length,
        topAltitudeDegrees:
          resolved.bottomAltitudeDegrees + geometry.fieldOfView.degrees,
        verticalFieldOfViewDegrees: geometry.fieldOfView.degrees,
      },
      namedStars: [],
      svg,
    };
  }
}
