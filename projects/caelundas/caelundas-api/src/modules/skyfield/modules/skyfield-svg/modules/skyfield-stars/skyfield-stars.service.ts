import { Injectable } from "@nestjs/common";

import {
  COLOR_BUCKETS_PER_UNIT,
  DEBUG_STAR_FACTOR,
  GLOW_MAGNITUDE_LIMIT,
  GLOW_RADIUS_FACTOR,
  STAR_RADIUS_BASE,
  STAR_RADIUS_FLOOR,
  STAR_RADIUS_PER_MAGNITUDE,
} from "../../../../skyfield.constants";
import { SkyfieldColorsService } from "../../../skyfield-colors/skyfield-colors.service";
import { SkyfieldProjectionService } from "../skyfield-projection/skyfield-projection.service";

import type {
  RenderedStar,
  ResolvedSkyfieldOptions,
  SelectedStars,
  SkyGeometry,
  StarRow,
} from "../../../../skyfield.types";

/**
 * Draws the stars: which are bright enough and on a ring the window crosses,
 * how big and what color each is, and how they group into SVG markup.
 */
@Injectable()
export class SkyfieldStarsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly skyfieldColorsService: SkyfieldColorsService,
    private readonly skyfieldProjectionService: SkyfieldProjectionService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Narrows a star that may have been culled to one that was drawn.
   */
  private isRendered(value: RenderedStar | undefined): value is RenderedStar {
    return value !== undefined;
  }

  /**
   * Draws one star, or returns nothing when its ring never crosses the
   * window.
   */
  private renderStar(
    geometry: SkyGeometry,
    star: StarRow,
    options: ResolvedSkyfieldOptions,
  ): RenderedStar | undefined {
    const [
      rightAscensionHours,
      declinationDegrees,
      magnitude,
      colorIndex,
      hipparcosNumber,
      name,
    ] = star;
    const { radius, x, y } = this.skyfieldProjectionService.project(geometry, [
      rightAscensionHours,
      declinationDegrees,
    ]);

    if (!this.skyfieldProjectionService.isOnVisibleRing(geometry, radius)) {
      return undefined;
    }

    const center = `cx="${x.toFixed(1)}" cy="${y.toFixed(1)}"`;
    const size = this.starRadius(magnitude, options);
    const data = options.fullDome
      ? ` data-star="${String(hipparcosNumber ?? 0)}|${magnitude.toFixed(2)}|${rightAscensionHours.toFixed(3)}|${declinationDegrees.toFixed(2)}|${colorIndex.toFixed(2)}${name ? `|${name}` : ""}"`
      : "";

    return {
      circle: `<circle ${center} r="${size.toFixed(2)}"${data}/>`,
      colorBucket: this.skyfieldColorsService.colorBucketOf(colorIndex),
      glow:
        magnitude < GLOW_MAGNITUDE_LIMIT
          ? `<circle ${center} r="${(size * GLOW_RADIUS_FACTOR).toFixed(2)}"/>`
          : undefined,
    };
  }

  /**
   * Sizes a star dot from its magnitude, the scale and the tuning view.
   */
  private starRadius(
    magnitude: number,
    options: ResolvedSkyfieldOptions,
  ): number {
    return (
      Math.max(
        STAR_RADIUS_FLOOR,
        STAR_RADIUS_BASE - STAR_RADIUS_PER_MAGNITUDE * magnitude,
      ) *
      options.starScale *
      (options.debug ? DEBUG_STAR_FACTOR : 1)
    );
  }

  // 🌎 Public Methods

  /**
   * Groups the glows behind bright stars, or nothing when none is bright.
   */
  public formatGlowGroup(rendered: readonly RenderedStar[]): string {
    const glows = rendered.flatMap((star) =>
      star.glow === undefined ? [] : [star.glow],
    );

    return glows.length > 0
      ? `<g fill="url(#star-glow)">${glows.join("")}</g>`
      : "";
  }

  /**
   * Groups circles by color bucket, so one `<g>` carries each color and the
   * SVG stays small.
   */
  public formatStarGroups(rendered: readonly RenderedStar[]): string {
    const buckets = new Map<number, string[]>();

    for (const star of rendered) {
      const circles = buckets.get(star.colorBucket) ?? [];

      circles.push(star.circle);
      buckets.set(star.colorBucket, circles);
    }

    return Array.from(
      buckets,
      ([bucket, circles]) =>
        `<g fill="${this.skyfieldColorsService.colorFromIndex(bucket / COLOR_BUCKETS_PER_UNIT)}">${circles.join("")}</g>`,
    ).join("");
  }

  /**
   * Draws the stars bright enough and on rings that cross the window.
   */
  public select(
    geometry: SkyGeometry,
    options: ResolvedSkyfieldOptions,
  ): SelectedStars {
    const offered = options.stars.filter(
      (star) => star[2] <= options.faintestMagnitude,
    );
    const rendered = offered
      .map((star) => this.renderStar(geometry, star, options))
      .filter((star) => this.isRendered(star));

    return { inCatalog: offered.length, rendered };
  }
}
