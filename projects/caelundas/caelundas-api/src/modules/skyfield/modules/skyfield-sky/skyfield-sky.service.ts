import { Injectable } from "@nestjs/common";

import {
  COLOR_BUCKETS_PER_UNIT,
  SKY_BOUNDARY_STEP_DEGREES,
  SKY_STEP_DEGREES,
} from "../../skyfield.constants";
import { SkyfieldColorsService } from "../skyfield-colors/skyfield-colors.service";
import { SkyfieldInputService } from "../skyfield-input/skyfield-input.service";
import { SkyfieldAlmanacService } from "../skyfield-svg/modules/skyfield-almanac/skyfield-almanac.service";
import { SkyfieldBoundariesService } from "../skyfield-svg/modules/skyfield-boundaries/skyfield-boundaries.service";
import { SkyfieldEclipticService } from "../skyfield-svg/modules/skyfield-ecliptic/skyfield-ecliptic.service";
import { SkyfieldLinesService } from "../skyfield-svg/modules/skyfield-lines/skyfield-lines.service";

import type {
  SkyfieldCatalog,
  SkyfieldSkyRequest,
  SkyPoint,
} from "../../skyfield.types";
import type { SkyfieldSkyEntity } from "./skyfield-sky.entities";
import type { SkyfieldSkyCatalog } from "./skyfield-sky.types";
import type { GraphQLData } from "@codebase/interface";

/**
 * Assembles the skyfield as equatorial data, from the same curves the SVG projects.
 */
@Injectable()
export class SkyfieldSkyService {
  // 🏗 Dependency Injection

  constructor(
    private readonly skyfieldAlmanacService: SkyfieldAlmanacService,
    private readonly skyfieldBoundariesService: SkyfieldBoundariesService,
    private readonly skyfieldColorsService: SkyfieldColorsService,
    private readonly skyfieldEclipticService: SkyfieldEclipticService,
    private readonly skyfieldInputService: SkyfieldInputService,
    private readonly skyfieldLinesService: SkyfieldLinesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The ecliptic, sign boundaries, glyph places and subdivision ticks. */
  private buildEcliptic({
    ecliptic,
    signPie,
    signs,
    signSubdivisions,
  }: SkyfieldSkyRequest): Pick<
    GraphQLData<SkyfieldSkyEntity>,
    "ecliptic" | "signBoundaries" | "signLabels" | "signSubdivisions"
  > {
    return {
      ecliptic: ecliptic
        ? this.roundPoints(this.skyfieldEclipticService.trace(SKY_STEP_DEGREES))
        : [],
      signBoundaries: this.skyfieldEclipticService
        .buildSignBoundaries({
          signPie,
          signs,
          stepDegrees: SKY_STEP_DEGREES,
        })
        .map(({ points, sign }) => ({
          points: this.roundPoints(points),
          sign,
        })),
      signLabels: this.skyfieldEclipticService
        .buildSignLabels(signs)
        .map(({ edge, point, sign }) => ({
          edge,
          point: this.roundPoint(point),
          sign,
        })),
      signSubdivisions: this.skyfieldAlmanacService
        .buildSignSubdivisions(signSubdivisions, SKY_STEP_DEGREES)
        .map((points) => this.roundPoints(points)),
    };
  }

  /** The wheel's season arc, hexadecan ticks and divisions. */
  private buildWheelCurves({
    signPie,
    wheel,
  }: SkyfieldSkyRequest): Pick<
    GraphQLData<SkyfieldSkyEntity>,
    "activeSeasonArc" | "hexadecans" | "wheelDivisions"
  > {
    const arc =
      wheel.activeSeason === undefined
        ? undefined
        : this.skyfieldAlmanacService.buildSeasonArc(
            wheel.activeSeason,
            SKY_STEP_DEGREES,
          );

    return {
      activeSeasonArc: arc && {
        color: arc.division.color,
        points: this.roundPoints(arc.points),
        slug: arc.division.slug,
      },
      hexadecans: wheel.hexadecans
        ? this.skyfieldAlmanacService
            .buildHexadecans(SKY_STEP_DEGREES)
            .map((points) => this.roundPoints(points))
        : [],
      wheelDivisions: this.skyfieldAlmanacService
        .buildWheelDivisions(wheel, {
          fullPie: signPie,
          stepDegrees: SKY_STEP_DEGREES,
        })
        .map(({ division, labelPoint, points }) => ({
          color: division.color,
          kind: division.kind,
          labelPoint: this.roundPoint(labelPoint),
          name: division.name,
          points: this.roundPoints(points),
          slug: division.slug,
        })),
    };
  }

  /** The wheel's season names and solar apsides. */
  private buildWheelMarkers({
    wheel,
  }: SkyfieldSkyRequest): Pick<
    GraphQLData<SkyfieldSkyEntity>,
    "seasonLabels" | "solarApsides"
  > {
    return {
      seasonLabels:
        wheel.intervals === true
          ? this.skyfieldAlmanacService
              .buildSeasonLabels(wheel.activeSeason)
              .map(({ division, isActive, name, point }) => ({
                color: division.color,
                isActive,
                name,
                point: this.roundPoint(point),
                slug: division.slug,
              }))
          : [],
      solarApsides: wheel.helios
        ? this.skyfieldAlmanacService
            .buildSolarApsides()
            .map(({ color, name, point, slug }) => ({
              color,
              name,
              point: this.roundPoint(point),
              slug,
            }))
        : [],
    };
  }

  /** Rounds a sampled point, so the payload stays small. */
  private roundPoint([hours, degrees]: SkyPoint): SkyPoint {
    // Adding zero turns a rounded -0 into 0.
    return [
      (Math.round(hours * 100_000) / 100_000 + 0) % 24,
      Math.round(degrees * 10_000) / 10_000 + 0,
    ];
  }

  /** Rounds every point of a curve. */
  private roundPoints(points: readonly SkyPoint[]): SkyPoint[] {
    return points.map((point) => this.roundPoint(point));
  }

  // 🌎 Public Methods

  /**
   * Builds one query's sky from the prepared catalog.
   */
  public build(
    catalog: SkyfieldSkyCatalog,
    request: SkyfieldSkyRequest,
  ): GraphQLData<SkyfieldSkyEntity> {
    const selectedConstellations =
      this.skyfieldInputService.selectConstellations(
        catalog.constellations,
        request.constellations,
      );
    const selected = new Set(selectedConstellations);

    return {
      ...this.buildEcliptic(request),
      ...this.buildWheelCurves(request),
      ...this.buildWheelMarkers(request),
      aspects: request.aspects.map(
        ({ actualAngleDegrees, bodyA, bodyB, group, slug }) => ({
          bodyASlug: bodyA.slug,
          bodyBSlug: bodyB.slug,
          group,
          separationDegrees: actualAngleDegrees,
          slug,
        }),
      ),
      constellationBoundaries: catalog.boundaries,
      constellationSegments: catalog.segments.filter(({ designation }) =>
        selected.has(designation),
      ),
      localSiderealDegrees: request.localSiderealDegrees,
      selectedConstellations,
      siderealPeriodSeconds: request.periodSeconds,
      stars: request.showStars
        ? catalog.stars.filter(
            ({ magnitude }) => magnitude <= request.faintestMagnitude,
          )
        : [],
    };
  }

  /**
   * Builds what no query changes: star colors, segment curves and border curves.
   */
  public prepare({
    boundaries,
    constellations,
    segments,
    stars,
  }: SkyfieldCatalog): SkyfieldSkyCatalog {
    return {
      boundaries: boundaries.map((boundary) => ({
        firstConstellationId: boundary.firstConstellationId,
        points: this.roundPoints(
          this.skyfieldBoundariesService.interpolatePolyline(
            boundary.points,
            SKY_BOUNDARY_STEP_DEGREES,
          ),
        ),
        secondConstellationId: boundary.secondConstellationId,
        sequence: boundary.sequence,
      })),
      constellations,
      segments: segments.map((segment) => ({
        designation: segment.designation ?? segment.name,
        points: this.roundPoints(
          this.skyfieldLinesService.interpolate(segment, SKY_STEP_DEGREES),
        ),
      })),
      stars: stars.map(
        ([
          rightAscensionHours,
          declinationDegrees,
          magnitude,
          colorIndex,
          hipparcosNumber = 0,
          name = null,
        ]) => ({
          color: this.skyfieldColorsService.colorFromIndex(
            this.skyfieldColorsService.colorBucketOf(colorIndex) /
              COLOR_BUCKETS_PER_UNIT,
          ),
          colorIndex,
          declinationDegrees,
          hipparcosNumber,
          magnitude,
          name,
          rightAscensionHours,
        }),
      ),
    };
  }
}
