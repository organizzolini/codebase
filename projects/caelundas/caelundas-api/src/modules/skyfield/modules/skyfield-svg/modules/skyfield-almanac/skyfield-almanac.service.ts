import { Injectable } from "@nestjs/common";

import {
  DEGREES_PER_HOUR,
  OBLIQUITY_DEGREES,
  RADIANS_PER_DEGREE,
  SIGN_BOUNDARY_HALF_LATITUDE_DEGREES,
  SIGN_BOUNDARY_STEPS,
  SIGN_PIE_STEPS,
  SKYFIELD_SYMBOL_FONT,
} from "../../../../skyfield.constants";
import { SkyfieldProjectionService } from "../skyfield-projection/skyfield-projection.service";

import {
  SOLAR_APHELION_LONGITUDE_DEGREES,
  SOLAR_PERIHELION_LONGITUDE_DEGREES,
  WHEEL_LABEL_LATITUDE_DEGREES,
  WHEEL_OF_THE_YEAR_DIVISIONS,
  WHEEL_SEASON_LABEL_LATITUDE_DEGREES,
} from "./skyfield-almanac.constants";

import type {
  SkyfieldSignSubdivisions,
  SkyfieldWheelSelection,
  SkyGeometry,
  SkyPoint,
  WheelDivisionDefinition,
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

  /** Builds a radial ecliptic boundary polyline (short tick or full-sky pie meridian). */
  private buildBoundaryLine(
    longitudeDegrees: number,
    fullPie: boolean,
    halfLatitudeDegrees = SIGN_BOUNDARY_HALF_LATITUDE_DEGREES,
  ): SkyPoint[] {
    if (fullPie) {
      return Array.from({ length: SIGN_PIE_STEPS + 1 }, (_, step) =>
        this.toEclipticPoint(
          longitudeDegrees,
          90 - (175 * step) / SIGN_PIE_STEPS,
        ),
      );
    }

    return Array.from({ length: SIGN_BOUNDARY_STEPS + 1 }, (_, step) =>
      this.toEclipticPoint(
        longitudeDegrees,
        -halfLatitudeDegrees +
          (2 * halfLatitudeDegrees * step) / SIGN_BOUNDARY_STEPS,
      ),
    );
  }

  /** Renders Perihelion and Aphelion diamond markers along the ecliptic. */
  private formatHeliosPoints(geometry: SkyGeometry): string {
    const entries = [
      {
        apsis: "perihelion",
        color: "#f59e0b",
        label: "Perihelion",
        longitude: SOLAR_PERIHELION_LONGITUDE_DEGREES,
      },
      {
        apsis: "aphelion",
        color: "#93c5fd",
        label: "Aphelion",
        longitude: SOLAR_APHELION_LONGITUDE_DEGREES,
      },
    ];

    return entries
      .flatMap((entry) => {
        const point = this.skyfieldProjectionService.project(
          geometry,
          this.toEclipticPoint(entry.longitude, -5),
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
          `<g data-skyfield-upright="" data-solar-apsis="${entry.apsis}" data-x="${x}" data-y="${y}" transform="translate(${x} ${y})">` +
            `<polygon points="0,-4 4,0 0,4 -4,0" fill="${entry.color}" fill-opacity="0.85"/>` +
            `<text x="7" y="3" fill="${entry.color}" fill-opacity="0.85" font-size="9.5" ` +
            `font-family="${SKYFIELD_SYMBOL_FONT}">${entry.label}</text></g>`,
        ];
      })
      .join("");
  }

  /** Renders hexadecan 22.5° ecliptic ticks when enabled. */
  private formatHexadecanTicks(geometry: SkyGeometry): string {
    const parts: string[] = [];

    for (let lon = 22.5; lon < 360; lon += 45) {
      parts.push(
        this.formatVisiblePolyline(
          geometry,
          this.buildBoundaryLine(lon, false, 6),
          'stroke="#fde68a" stroke-opacity="0.28" stroke-width="0.8" stroke-dasharray="2 3"',
        ),
      );
    }

    return parts.join("");
  }

  /** Renders a highlighted ecliptic arc spanning the active 90° season wedge. */
  private formatSeasonArc(geometry: SkyGeometry, seasonSlug: string): string {
    const division = WHEEL_OF_THE_YEAR_DIVISIONS.find(
      (entry) => entry.slug === seasonSlug,
    );

    if (division === undefined) {
      return "";
    }

    const points = Array.from({ length: 19 }, (_, step) =>
      this.toEclipticPoint(division.longitudeDegrees + step * 5, 0),
    );

    return this.formatVisiblePolyline(
      geometry,
      points,
      `stroke="${division.color}" stroke-opacity="0.45" stroke-width="4"`,
    );
  }

  /** Renders the four seasonal wedge labels on an inner concentric ring clear of spoke labels. */
  private formatSeasonLabels(
    geometry: SkyGeometry,
    activeSeason: string | undefined,
  ): string {
    return WHEEL_OF_THE_YEAR_DIVISIONS.flatMap((division) => {
      if (division.seasonName === undefined) {
        return [];
      }

      const midpoint = (division.longitudeDegrees + 45) % 360;
      const point = this.skyfieldProjectionService.project(
        geometry,
        this.toEclipticPoint(midpoint, WHEEL_SEASON_LABEL_LATITUDE_DEGREES),
      );

      if (
        !this.skyfieldProjectionService.isOnVisibleRing(geometry, point.radius)
      ) {
        return [];
      }

      const x = point.x.toFixed(1);
      const y = point.y.toFixed(1);
      const opacity = activeSeason === division.slug ? "0.9" : "0.58";

      return [
        `<g data-skyfield-upright="" data-wheel-season="${division.slug}" data-x="${x}" data-y="${y}" ` +
          `transform="translate(${x} ${y})"><text x="0" y="3.5" text-anchor="middle" fill="${division.color}" ` +
          `fill-opacity="${opacity}" font-size="10" font-family="${SKYFIELD_SYMBOL_FONT}" ` +
          `font-weight="600" letter-spacing="0.08em">${division.seasonName.toUpperCase()}</text></g>`,
      ];
    }).join("");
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
    division: Readonly<WheelDivisionDefinition>,
    fullPie: boolean,
  ): string {
    const isQuarter = division.kind === "quarter";
    const dash = isQuarter ? "" : ' stroke-dasharray="4 4"';
    const opacity = isQuarter ? "0.46" : "0.32";
    const width = isQuarter ? "1.3" : "0.95";
    const spoke = this.formatVisiblePolyline(
      geometry,
      this.buildBoundaryLine(division.longitudeDegrees, fullPie),
      `stroke="${division.color}" stroke-opacity="${opacity}" stroke-width="${width}"${dash}`,
    );
    const point = this.skyfieldProjectionService.project(
      geometry,
      this.toEclipticPoint(
        division.longitudeDegrees,
        WHEEL_LABEL_LATITUDE_DEGREES,
      ),
    );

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

  /** Converts ecliptic longitude and latitude (degrees) to equatorial RA hours and Dec degrees. */
  private toEclipticPoint(
    longitudeDegrees: number,
    latitudeDegrees: number,
  ): SkyPoint {
    const longitude = longitudeDegrees * RADIANS_PER_DEGREE;
    const latitude = latitudeDegrees * RADIANS_PER_DEGREE;
    const obliquity = OBLIQUITY_DEGREES * RADIANS_PER_DEGREE;
    const sinDec =
      Math.sin(latitude) * Math.cos(obliquity) +
      Math.cos(latitude) * Math.sin(obliquity) * Math.sin(longitude);
    const declinationDegrees =
      Math.asin(Math.max(-1, Math.min(1, sinDec))) / RADIANS_PER_DEGREE;
    const y =
      Math.sin(longitude) * Math.cos(obliquity) -
      Math.tan(latitude) * Math.sin(obliquity);
    const x = Math.cos(longitude);
    const raDegrees =
      (((Math.atan2(y, x) / RADIANS_PER_DEGREE) % 360) + 360) % 360;

    return [raDegrees / DEGREES_PER_HOUR, declinationDegrees];
  }

  // 🌎 Public Methods

  /**
   * Draws fine 10° decan and 15° half-sign subdivision ticks along the ecliptic.
   */
  public formatSignSubdivisions(
    geometry: SkyGeometry,
    subdivisions: Readonly<SkyfieldSignSubdivisions>,
  ): string {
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

    if (longitudes.size === 0) {
      return "";
    }

    const lines = [...longitudes]
      .map((lon) =>
        this.formatVisiblePolyline(
          geometry,
          this.buildBoundaryLine(lon, false, 4.5),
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

    for (const division of WHEEL_OF_THE_YEAR_DIVISIONS) {
      if (division.kind === "quarter" ? wheel.quarters : wheel.eighths) {
        parts.push(this.formatWheelDivision(geometry, division, fullPie));
      }
    }

    parts.push(...this.formatWheelExtras(geometry, wheel));

    const content = parts.join("");

    return content.length > 0
      ? `<g data-layer="wheel-of-the-year">${content}</g>`
      : "";
  }
}
