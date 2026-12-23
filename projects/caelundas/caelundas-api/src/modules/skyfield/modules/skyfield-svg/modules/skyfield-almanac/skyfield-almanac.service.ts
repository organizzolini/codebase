import { Injectable } from "@nestjs/common";

import {
  ECLIPTIC_STEP_DEGREES,
  SIGN_BOUNDARY_HALF_LATITUDE_DEGREES,
  SIGN_BOUNDARY_STEPS,
  SIGN_PIE_STEPS,
  SKYFIELD_SYMBOL_FONT,
} from "../../../../skyfield.constants";
import { SkyfieldProjectionService } from "../skyfield-projection/skyfield-projection.service";

import {
  HEXADECAN_HALF_LATITUDE_DEGREES,
  SOLAR_APHELION_LONGITUDE_DEGREES,
  SOLAR_PERIHELION_LONGITUDE_DEGREES,
  SUBDIVISION_HALF_LATITUDE_DEGREES,
  WHEEL_LABEL_LATITUDE_DEGREES,
  WHEEL_OF_THE_YEAR_DIVISIONS,
  WHEEL_SEASON_LABEL_LATITUDE_DEGREES,
} from "./skyfield-almanac.constants";

import type {
  SkyfieldSeasonArc,
  SkyfieldSeasonLabel,
  SkyfieldSignSubdivisions,
  SkyfieldSolarApsis,
  SkyfieldWheelDivisionCurve,
  SkyfieldWheelSelection,
  SkyGeometry,
  SkyPoint,
} from "../../../../skyfield.types";

/**
 * Draws Wheel of the Year pie boundaries and sign decan/half subdivisions along the ecliptic.
 */
@Injectable()
export class SkyfieldAlmanacService {
  // 🏗 Dependency Injection

  constructor(
    private readonly skyfieldProjectionService: SkyfieldProjectionService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Renders Perihelion and Aphelion diamond markers along the ecliptic. */
  private formatHeliosPoints(geometry: SkyGeometry): string {
    return this.buildSolarApsides()
      .flatMap((entry) => {
        const point = this.skyfieldProjectionService.project(
          geometry,
          entry.point,
        );

        if (
          !this.skyfieldProjectionService.isOnVisibleRing(
            geometry,
            point.radius,
          )
        ) {
          return [];
        }

        const x = point.x.toFixed(1);
        const y = point.y.toFixed(1);

        return [
          `<g data-skyfield-upright="" data-solar-apsis="${entry.slug}" data-x="${x}" data-y="${y}" transform="translate(${x} ${y})">` +
            `<polygon points="0,-4 4,0 0,4 -4,0" fill="${entry.color}" fill-opacity="0.85"/>` +
            `<text x="7" y="3" fill="${entry.color}" fill-opacity="0.85" font-size="9.5" ` +
            `font-family="${SKYFIELD_SYMBOL_FONT}">${entry.name}</text></g>`,
        ];
      })
      .join("");
  }

  /** Renders hexadecan 22.5° ecliptic ticks when enabled. */
  private formatHexadecanTicks(geometry: SkyGeometry): string {
    return this.buildHexadecans()
      .map((points) =>
        this.formatVisiblePolyline(
          geometry,
          points,
          'stroke="#fde68a" stroke-opacity="0.28" stroke-width="0.8" stroke-dasharray="2 3"',
        ),
      )
      .join("");
  }

  /** Renders a highlighted ecliptic arc spanning the active 90° season wedge. */
  private formatSeasonArc(geometry: SkyGeometry, seasonSlug: string): string {
    const arc = this.buildSeasonArc(seasonSlug);

    if (arc === undefined) {
      return "";
    }

    return this.formatVisiblePolyline(
      geometry,
      arc.points,
      `stroke="${arc.division.color}" stroke-opacity="0.45" stroke-width="4"`,
    );
  }

  /** Renders the four seasonal wedge labels on an inner concentric ring clear of spoke labels. */
  private formatSeasonLabels(
    geometry: SkyGeometry,
    activeSeason: string | undefined,
  ): string {
    return this.buildSeasonLabels(activeSeason)
      .flatMap(({ division, isActive, name, point: skyPoint }) => {
        const point = this.skyfieldProjectionService.project(
          geometry,
          skyPoint,
        );

        if (
          !this.skyfieldProjectionService.isOnVisibleRing(
            geometry,
            point.radius,
          )
        ) {
          return [];
        }

        const x = point.x.toFixed(1);
        const y = point.y.toFixed(1);
        const opacity = isActive ? "0.9" : "0.58";

        return [
          `<g data-skyfield-upright="" data-wheel-season="${division.slug}" data-x="${x}" data-y="${y}" ` +
            `transform="translate(${x} ${y})"><text x="0" y="3.5" text-anchor="middle" fill="${division.color}" ` +
            `fill-opacity="${opacity}" font-size="10" font-family="${SKYFIELD_SYMBOL_FONT}" ` +
            `font-weight="600" letter-spacing="0.08em">${name.toUpperCase()}</text></g>`,
        ];
      })
      .join("");
  }

  /** Formats a polyline of projected sky points, splitting where it exits the visible ring. */
  private formatVisiblePolyline(
    geometry: SkyGeometry,
    points: readonly SkyPoint[],
    strokeAttributes: string,
  ): string {
    const segments: string[][] = [];
    let current: string[] = [];

    for (const skyPoint of points) {
      const projected = this.skyfieldProjectionService.project(
        geometry,
        skyPoint,
      );

      if (
        this.skyfieldProjectionService.isOnVisibleRing(
          geometry,
          projected.radius,
        )
      ) {
        current.push(`${projected.x.toFixed(1)},${projected.y.toFixed(1)}`);
      } else if (current.length > 0) {
        segments.push(current);
        current = [];
      }
    }

    if (current.length > 0) {
      segments.push(current);
    }

    return segments
      .filter((segment) => segment.length > 1)
      .map(
        (segment) =>
          `<polyline points="${segment.join(" ")}" fill="none" ${strokeAttributes}/>`,
      )
      .join("");
  }

  /** Renders one Wheel of the Year boundary spoke and upright solstice/equinox/sabbat label. */
  private formatWheelDivision(
    geometry: SkyGeometry,
    { division, labelPoint, points }: Readonly<SkyfieldWheelDivisionCurve>,
  ): string {
    const isQuarter = division.kind === "quarter";
    const dash = isQuarter ? "" : ' stroke-dasharray="4 4"';
    const opacity = isQuarter ? "0.46" : "0.32";
    const width = isQuarter ? "1.3" : "0.95";
    const spoke = this.formatVisiblePolyline(
      geometry,
      points,
      `stroke="${division.color}" stroke-opacity="${opacity}" stroke-width="${width}"${dash}`,
    );
    const point = this.skyfieldProjectionService.project(geometry, labelPoint);

    if (
      !this.skyfieldProjectionService.isOnVisibleRing(geometry, point.radius)
    ) {
      return spoke;
    }

    const x = point.x.toFixed(1);
    const y = point.y.toFixed(1);
    const text = `${division.glyph} ${division.name}`;

    return (
      `${spoke}<g data-skyfield-upright="" data-wheel="${division.slug}" data-x="${x}" data-y="${y}" ` +
      `transform="translate(${x} ${y})"><text x="0" y="4" text-anchor="middle" fill="${division.color}" ` +
      `fill-opacity="0.82" font-size="11" font-family="${SKYFIELD_SYMBOL_FONT}" font-weight="600">${text}</text></g>`
    );
  }

  /** The optional labels, ticks, and Helios markers the wheel asks for. */
  private formatWheelExtras(
    geometry: SkyGeometry,
    wheel: Readonly<SkyfieldWheelSelection>,
  ): string[] {
    const parts: string[] = [];

    if (wheel.intervals === true) {
      parts.push(this.formatSeasonLabels(geometry, wheel.activeSeason));
    }

    if (wheel.hexadecans) {
      parts.push(this.formatHexadecanTicks(geometry));
    }

    if (wheel.helios) {
      parts.push(this.formatHeliosPoints(geometry));
    }

    return parts;
  }

  // 🌎 Public Methods

  /**
   * The hexadecan ticks, midway between the wheel's eight divisions.
   */
  public buildHexadecans(
    stepDegrees = (2 * HEXADECAN_HALF_LATITUDE_DEGREES) / SIGN_BOUNDARY_STEPS,
  ): SkyPoint[][] {
    return Array.from({ length: 8 }, (_, index) =>
      this.skyfieldProjectionService.buildEclipticMeridian(
        22.5 + index * 45,
        [-HEXADECAN_HALF_LATITUDE_DEGREES, HEXADECAN_HALF_LATITUDE_DEGREES],
        stepDegrees,
      ),
    );
  }

  /**
   * The ecliptic across the season's quarter turn, or nothing for another slug.
   */
  public buildSeasonArc(
    seasonSlug: string,
    stepDegrees = ECLIPTIC_STEP_DEGREES,
  ): SkyfieldSeasonArc | undefined {
    const division = WHEEL_OF_THE_YEAR_DIVISIONS.find(
      (entry) => entry.slug === seasonSlug,
    );

    return division === undefined
      ? undefined
      : {
          division,
          points: this.skyfieldProjectionService.buildEclipticArc(
            division.longitudeDegrees,
            90,
            stepDegrees,
          ),
        };
  }

  /**
   * Where each season's name sits, midway through its quarter.
   */
  public buildSeasonLabels(
    activeSeason: string | undefined,
  ): SkyfieldSeasonLabel[] {
    return WHEEL_OF_THE_YEAR_DIVISIONS.flatMap((division) =>
      division.seasonName === undefined
        ? []
        : [
            {
              division,
              isActive: activeSeason === division.slug,
              name: division.seasonName,
              point: this.skyfieldProjectionService.toEclipticPoint(
                (division.longitudeDegrees + 45) % 360,
                WHEEL_SEASON_LABEL_LATITUDE_DEGREES,
              ),
            },
          ],
    );
  }

  /**
   * The decan and half-sign ticks asked for.
   */
  public buildSignSubdivisions(
    subdivisions: Readonly<SkyfieldSignSubdivisions>,
    stepDegrees = (2 * SUBDIVISION_HALF_LATITUDE_DEGREES) / SIGN_BOUNDARY_STEPS,
  ): SkyPoint[][] {
    const longitudes = new Set<number>();

    if (subdivisions.decans) {
      for (let lon = 10; lon < 360; lon += 10) {
        if (lon % 30 !== 0) {
          longitudes.add(lon);
        }
      }
    }

    if (subdivisions.halves) {
      for (let lon = 15; lon < 360; lon += 30) {
        longitudes.add(lon);
      }
    }

    return Array.from(longitudes, (lon) =>
      this.skyfieldProjectionService.buildEclipticMeridian(
        lon,
        [-SUBDIVISION_HALF_LATITUDE_DEGREES, SUBDIVISION_HALF_LATITUDE_DEGREES],
        stepDegrees,
      ),
    );
  }

  /**
   * The Perihelion and Aphelion markers, just south of the ecliptic.
   */
  public buildSolarApsides(): SkyfieldSolarApsis[] {
    return [
      {
        color: "#f59e0b",
        longitude: SOLAR_PERIHELION_LONGITUDE_DEGREES,
        name: "Perihelion",
        slug: "perihelion",
      },
      {
        color: "#93c5fd",
        longitude: SOLAR_APHELION_LONGITUDE_DEGREES,
        name: "Aphelion",
        slug: "aphelion",
      },
    ].map(({ color, longitude, name, slug }) => ({
      color,
      name,
      point: this.skyfieldProjectionService.toEclipticPoint(longitude, -5),
      slug,
    }));
  }

  /**
   * The wheel's divisions asked for, each with its spoke and label point.
   */
  public buildWheelDivisions(
    wheel: Readonly<SkyfieldWheelSelection>,
    options: { fullPie: boolean; stepDegrees?: number },
  ): SkyfieldWheelDivisionCurve[] {
    const latitudes: readonly [number, number] = options.fullPie
      ? [90, -85]
      : [
          -SIGN_BOUNDARY_HALF_LATITUDE_DEGREES,
          SIGN_BOUNDARY_HALF_LATITUDE_DEGREES,
        ];
    const stepDegrees =
      options.stepDegrees ??
      Math.abs(latitudes[1] - latitudes[0]) /
        (options.fullPie ? SIGN_PIE_STEPS : SIGN_BOUNDARY_STEPS);

    return WHEEL_OF_THE_YEAR_DIVISIONS.filter((division) =>
      division.kind === "quarter" ? wheel.quarters : wheel.eighths,
    ).map((division) => ({
      division,
      labelPoint: this.skyfieldProjectionService.toEclipticPoint(
        division.longitudeDegrees,
        WHEEL_LABEL_LATITUDE_DEGREES,
      ),
      points: this.skyfieldProjectionService.buildEclipticMeridian(
        division.longitudeDegrees,
        latitudes,
        stepDegrees,
      ),
    }));
  }

  /**
   * Draws fine 10° decan and 15° half-sign subdivision ticks along the ecliptic.
   */
  public formatSignSubdivisions(
    geometry: SkyGeometry,
    subdivisions: Readonly<SkyfieldSignSubdivisions>,
  ): string {
    const lines = this.buildSignSubdivisions(subdivisions)
      .map((points) =>
        this.formatVisiblePolyline(
          geometry,
          points,
          'stroke="#ffffff" stroke-opacity="0.22" stroke-width="0.7" stroke-dasharray="2 2"',
        ),
      )
      .join("");

    return lines.length > 0
      ? `<g data-layer="sign-subdivisions">${lines}</g>`
      : "";
  }

  /**
   * Draws Wheel of the Year pie-shaped ecliptic boundaries, seasonal labels, active season highlight, and Helios markers.
   */
  public formatWheelOfTheYear(
    geometry: SkyGeometry,
    wheel: Readonly<SkyfieldWheelSelection>,
    fullPie: boolean,
  ): string {
    const parts: string[] = [];

    if (wheel.activeSeason !== undefined) {
      parts.push(this.formatSeasonArc(geometry, wheel.activeSeason));
    }

    for (const curve of this.buildWheelDivisions(wheel, { fullPie })) {
      parts.push(this.formatWheelDivision(geometry, curve));
    }

    parts.push(...this.formatWheelExtras(geometry, wheel));

    const content = parts.join("");

    return content.length > 0
      ? `<g data-layer="wheel-of-the-year">${content}</g>`
      : "";
  }
}
