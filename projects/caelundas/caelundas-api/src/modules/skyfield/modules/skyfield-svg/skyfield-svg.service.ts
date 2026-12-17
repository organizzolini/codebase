// Stars are the HYG v4.1 database (CC BY-SA 4.0), stored by caelundas-cli to
// magnitude 6.5 and declination -45 degrees or north. Keep its license and
// credit to David Nash and the HYG contributors. The constellation figures are
// d3-celestial's (BSD-3-Clause, Olaf Frohn).

import { Injectable } from "@nestjs/common";

import { SkyfieldColorsService } from "../skyfield-colors/skyfield-colors.service";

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
} from "../skyfield-catalog/skyfield-catalog.types";

/**
 * Builds the skyfield's SVG from the services that frame, draw and color
 * its parts.
 */
@Injectable()
export class SkyfieldSvgService {
  // 🏗 Dependency Injection

  constructor(
    private readonly colors: SkyfieldColorsService,
    private readonly ecliptic: SkyfieldEclipticService,
    private readonly lines: SkyfieldLinesService,
    private readonly options: SkyfieldOptionsService,
    private readonly stars: SkyfieldStarsService,
    private readonly view: SkyfieldViewService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Joins the definitions, ground, spinning star group and overlay into one
   * SVG.
   */
  private assemble(parts: {
    geometry: SkyGeometry;
    /** The figures, drawn beneath the stars. */
    lines: string;
    motion: Motion;
    options: ResolvedSkyfieldOptions;
    rendered: readonly RenderedStar[];
    viewport: Viewport;
  }): string {
    const { geometry, lines, motion, options, rendered, viewport } = parts;
    const spin = options.still
      ? ""
      : this.formatSpin(options.localSiderealDegrees, motion.periodSeconds);
    const start = `rotate(${(-options.localSiderealDegrees).toFixed(3)})`;
    const sky = `${spin}${lines}${this.stars.formatGlowGroup(rendered)}${this.stars.formatStarGroups(rendered)}`;

    return (
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewport.viewBox}" ` +
      `preserveAspectRatio="${viewport.aspectRatio}" role="img" ` +
      `aria-label="Slowly rotating star field">${this.colors.formatSkyDefinitions(options.backgroundTopColor, options.backgroundBottomColor)}${
        viewport.ground
      }<g transform="translate(${geometry.poleX} ${geometry.poleY.toFixed(1)})"><g${options.still ? ` transform="${start}"` : ""}>${sky}</g></g>${
        viewport.overlay
      }</svg>`
    );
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
  public build(options: SkyfieldOptions): Skyfield {
    const resolved = this.options.withDefaults(options);
    const geometry = this.view.computeGeometry(resolved);
    const { inCatalog, rendered } = this.stars.select(geometry, resolved);
    const motion = this.view.computeMotion(geometry, resolved);
    const viewport = this.view.buildViewport(geometry, resolved);
    const lines = this.lines.formatConstellationLines(
      geometry,
      resolved.constellationSegments,
      resolved,
    );
    const svg = this.assemble({
      geometry,
      lines: `${resolved.ecliptic ? this.ecliptic.formatEcliptic(geometry, resolved) : ""}${lines.markup}`,
      motion,
      options: resolved,
      rendered,
      viewport,
    });

    return {
      measurements: {
        bottomAltitudeDegrees: resolved.bottomAltitudeDegrees,
        fieldOfViewClamped: geometry.fieldOfView.clamped,
        fieldOfViewLimitDegrees: geometry.fieldOfView.limitDegrees,
        periodSeconds: motion.periodSeconds,
        poleDistanceAboveScreen: -geometry.poleY,
        realTimeMultiple: motion.realTimeMultiple,
        segmentsDrawn: lines.segmentsDrawn,
        starsDrawn: rendered.length,
        starsInCatalog: inCatalog,
        svgLength: svg.length,
        topAltitudeDegrees:
          resolved.bottomAltitudeDegrees + geometry.fieldOfView.degrees,
        verticalFieldOfViewDegrees: geometry.fieldOfView.degrees,
      },
      svg,
    };
  }
}
