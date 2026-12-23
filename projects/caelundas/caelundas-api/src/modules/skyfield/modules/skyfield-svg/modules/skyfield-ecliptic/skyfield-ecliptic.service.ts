import { Injectable } from "@nestjs/common";

import {
  DEFAULT_OPTIONS,
  ECLIPTIC_ATTRIBUTES,
  ECLIPTIC_STEP_DEGREES,
  FULL_DOME_OUTER_POLAR_DEGREES,
  SIGN_BOUNDARY_HALF_LATITUDE_DEGREES,
  SIGN_BOUNDARY_STEPS,
  SIGN_GLYPH_BOUNDARY_OFFSET_DEGREES,
  SIGN_GLYPH_LATITUDE_DEGREES,
  SIGN_PIE_STEPS,
  SKYFIELD_SYMBOL_FONT,
  ZODIAC_SIGNS,
} from "../../../../skyfield.constants";
import { SkyfieldColorsService } from "../../../skyfield-colors/skyfield-colors.service";
import { SkyfieldProjectionService } from "../skyfield-projection/skyfield-projection.service";

import type {
  EclipticStyle,
  SkyfieldAspectPlacement,
  SkyfieldBodyPlacement,
  SkyfieldSignBoundary,
  SkyfieldSignLabel,
  SkyGeometry,
  SkyPoint,
} from "../../../../skyfield.types";

/**
 * Draws the ecliptic, zodiac sign boundaries, map boundary, and celestial bodies.
 */
@Injectable()
export class SkyfieldEclipticService {
  // 🏗 Dependency Injection

  constructor(
    private readonly skyfieldColorsService: SkyfieldColorsService,
    private readonly skyfieldProjectionService: SkyfieldProjectionService,
  ) {}

  // 🔐 Private Fields

  private readonly aspectDashes: Record<
    SkyfieldAspectPlacement["group"],
    string
  > = {
    compound: "",
    major: "",
    minor: ' stroke-dasharray="4 4"',
    specialty: ' stroke-dasharray="2 3"',
  };

  private readonly aspectOpacities: Record<
    SkyfieldAspectPlacement["group"],
    string
  > = {
    compound: "0.9",
    major: "0.78",
    minor: "0.62",
    specialty: "0.58",
  };

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Formats one planetary aspect line and upright angle label when both bodies are visible.
   */
  private formatAspectEntry(
    geometry: SkyGeometry,
    aspect: SkyfieldAspectPlacement,
  ): undefined | { label: string; line: string } {
    const pointA = this.skyfieldProjectionService.project(geometry, [
      aspect.bodyA.rightAscensionHours,
      aspect.bodyA.declinationDegrees,
    ]);
    const pointB = this.skyfieldProjectionService.project(geometry, [
      aspect.bodyB.rightAscensionHours,
      aspect.bodyB.declinationDegrees,
    ]);

    if (
      !this.skyfieldProjectionService.isOnVisibleRing(
        geometry,
        pointA.radius,
      ) ||
      !this.skyfieldProjectionService.isOnVisibleRing(geometry, pointB.radius)
    ) {
      return undefined;
    }

    const dash = this.aspectDashes[aspect.group];
    const opacity = this.aspectOpacities[aspect.group];
    const strokeWidth = aspect.group === "compound" ? "2" : "1.35";
    const midX = ((pointA.x + pointB.x) / 2).toFixed(1);
    const midY = ((pointA.y + pointB.y) / 2).toFixed(1);
    const angleLabel = `${aspect.glyph} ${aspect.actualAngleDegrees.toFixed(1)}°`;

    const compoundAttribute =
      aspect.compoundSlug === undefined
        ? ""
        : ` data-compound="${aspect.compoundSlug}"`;
    const eventIdAttribute =
      aspect.eventId === undefined ? "" : ` data-event-id="${aspect.eventId}"`;

    return {
      label:
        `<g data-skyfield-upright="" data-x="${midX}" data-y="${midY}" data-aspect="${aspect.slug}" ` +
        `data-body-a="${aspect.bodyA.slug}" data-body-b="${aspect.bodyB.slug}" transform="translate(${midX} ${midY})">` +
        `<text x="0" y="4" text-anchor="middle" fill="#04060f" stroke="#04060f" stroke-width="3.5" stroke-linejoin="round" ` +
        `font-size="11" font-family="${SKYFIELD_SYMBOL_FONT}" font-weight="600">${angleLabel}</text>` +
        `<text x="0" y="4" text-anchor="middle" fill="${aspect.color}" ` +
        `font-size="11" font-family="${SKYFIELD_SYMBOL_FONT}" font-weight="600">${angleLabel}</text></g>`,
      line:
        `<polyline data-aspect="${aspect.slug}" data-aspect-name="${aspect.name}" ` +
        `data-aspect-glyph="${aspect.glyph}" data-angle="${aspect.actualAngleDegrees.toFixed(1)}"${compoundAttribute}${eventIdAttribute} ` +
        `data-body-a="${aspect.bodyA.slug}" data-body-b="${aspect.bodyB.slug}" ` +
        `points="${pointA.x.toFixed(1)},${pointA.y.toFixed(1)} ${pointB.x.toFixed(1)},${pointB.y.toFixed(1)}" ` +
        `stroke="${aspect.color}" stroke-opacity="${opacity}" stroke-width="${strokeWidth}"${dash} fill="none" stroke-linecap="round"/>`,
    };
  }

  /**
   * Resolves requested sign slugs (including `"all"`) to zodiac definitions.
   */
  private resolveSigns(
    signs: readonly string[],
  ): readonly (typeof ZODIAC_SIGNS)[number][] {
    if (signs.length === 0) {
      return [];
    }

    const wanted = new Set(signs);

    if (wanted.has("all")) {
      return ZODIAC_SIGNS;
    }

    return ZODIAC_SIGNS.filter((sign) => wanted.has(sign.slug));
  }

  // 🌎 Public Methods

  /**
   * The boundary of each requested sign's two ends, once per longitude.
   */
  public buildSignBoundaries(options: {
    signPie: boolean;
    signs: readonly string[];
    /** Degrees between points; the SVG's own when left out. */
    stepDegrees?: number;
  }): SkyfieldSignBoundary[] {
    const longitudes = new Set(
      this.resolveSigns(options.signs).flatMap(({ startLongitude }) => [
        startLongitude,
        (startLongitude + 30) % 360,
      ]),
    );
    const latitudes: readonly [number, number] = options.signPie
      ? [90, -85]
      : [
          -SIGN_BOUNDARY_HALF_LATITUDE_DEGREES,
          SIGN_BOUNDARY_HALF_LATITUDE_DEGREES,
        ];
    const stepDegrees =
      options.stepDegrees ??
      Math.abs(latitudes[1] - latitudes[0]) /
        (options.signPie ? SIGN_PIE_STEPS : SIGN_BOUNDARY_STEPS);

    return Array.from(longitudes, (longitude) => ({
      points: this.skyfieldProjectionService.buildEclipticMeridian(
        longitude,
        latitudes,
        stepDegrees,
      ),
      sign: ZODIAC_SIGNS[longitude / 30]?.slug ?? "",
    }));
  }

  /**
   * Where each requested sign's glyph sits beside its start and end boundaries.
   */
  public buildSignLabels(signs: readonly string[]): SkyfieldSignLabel[] {
    return this.resolveSigns(signs).flatMap(({ glyph, slug, startLongitude }) =>
      (["start", "end"] as const).map((edge) => ({
        edge,
        glyph,
        point: this.skyfieldProjectionService.toEclipticPoint(
          edge === "start"
            ? startLongitude + SIGN_GLYPH_BOUNDARY_OFFSET_DEGREES
            : startLongitude + 30 - SIGN_GLYPH_BOUNDARY_OFFSET_DEGREES,
          SIGN_GLYPH_LATITUDE_DEGREES,
        ),
        sign: slug,
      })),
    );
  }

  /**
   * Draws planetary aspect lines connecting body pairs with upright glyphs and exact angles.
   */
  public formatAspects(
    geometry: SkyGeometry,
    aspects: readonly SkyfieldAspectPlacement[],
  ): string {
    const entries = aspects
      .map((aspect) => this.formatAspectEntry(geometry, aspect))
      .filter((entry) => entry !== undefined);

    if (entries.length === 0) {
      return "";
    }

    const lines = entries.map((entry) => entry.line).join("");
    const labels = entries.map((entry) => entry.label).join("");

    return `<g data-layer="aspects">${lines}${labels}</g>`;
  }

  /**
   * Draws celestial body markers with upright glyphs and labels.
   */
  public formatBodies(
    geometry: SkyGeometry,
    bodies: readonly SkyfieldBodyPlacement[],
    formatOverlay?: (body: Readonly<SkyfieldBodyPlacement>) => string,
  ): string {
    if (bodies.length === 0) {
      return "";
    }

    const items = bodies.flatMap((body) => {
      const point = this.skyfieldProjectionService.project(geometry, [
        body.rightAscensionHours,
        body.declinationDegrees,
      ]);

      if (
        !this.skyfieldProjectionService.isOnVisibleRing(geometry, point.radius)
      ) {
        return [];
      }

      const x = point.x.toFixed(1);
      const y = point.y.toFixed(1);
      const radius = body.radius.toFixed(1);
      const overlay = formatOverlay === undefined ? "" : formatOverlay(body);

      return [
        `<g data-skyfield-upright="" data-x="${x}" data-y="${y}" data-body="${body.slug}" ` +
          `transform="translate(${x} ${y})" style="pointer-events:all;cursor:pointer">` +
          `<circle r="${radius}" fill="${body.color}" stroke="#04060f" stroke-width="1"/>${
            overlay
          }<text x="${(body.radius + 5).toFixed(1)}" y="4" fill="${body.color}" ` +
          `font-size="12" font-family="${SKYFIELD_SYMBOL_FONT}" font-weight="600">` +
          `${body.glyph} ${body.name}</text></g>`,
      ];
    });

    return items.length > 0
      ? `<g data-layer="bodies">${items.join("")}</g>`
      : "";
  }

  /**
   * Draws the ecliptic as a dashed path cut where it leaves the ring the
   * window crosses. Answers nothing when no part of it shows.
   */
  public formatEcliptic(geometry: SkyGeometry, style: EclipticStyle): string {
    const runs = this.skyfieldProjectionService.splitIntoRuns(
      geometry,
      this.trace(),
    );

    if (runs.length === 0) {
      return "";
    }

    const color = this.skyfieldColorsService.readColor(
      style.eclipticColor,
      DEFAULT_OPTIONS.eclipticColor,
    );

    return `<g data-layer="ecliptic" stroke="${color}" stroke-opacity="${String(style.eclipticOpacity)}" stroke-width="${String(style.eclipticWidth)}" ${ECLIPTIC_ATTRIBUTES}>${runs.map((run) => this.skyfieldProjectionService.formatPolyline(run)).join("")}</g>`;
  }

  /**
   * Draws a dotted boundary circle at the outer edge of the full-dome sky map.
   */
  public formatMapBoundary(
    geometry: SkyGeometry,
    style: EclipticStyle,
  ): string {
    const color = this.skyfieldColorsService.readColor(
      style.eclipticColor,
      DEFAULT_OPTIONS.eclipticColor,
    );
    const radius =
      geometry.scale *
      this.skyfieldProjectionService.tangentOfHalfAngle(
        FULL_DOME_OUTER_POLAR_DEGREES,
      );
    const opacity = Math.max(style.eclipticOpacity, 0.25);

    return (
      `<g data-layer="map-boundary">` +
      `<circle cx="0" cy="0" r="${radius.toFixed(1)}" stroke="${color}" ` +
      `stroke-opacity="${String(opacity)}" stroke-width="${String(style.eclipticWidth)}" ` +
      `${ECLIPTIC_ATTRIBUTES}/></g>`
    );
  }

  /**
   * Draws perpendicular zodiac boundary ticks (or full-sky pie divisions) along
   * the ecliptic and upright monochrome sign glyphs for each requested sign.
   */
  public formatSignBoundaries(
    geometry: SkyGeometry,
    options: EclipticStyle & { signPie?: boolean; signs: readonly string[] },
  ): string {
    const selected = this.resolveSigns(options.signs);
    const signPie = options.signPie ?? false;

    if (selected.length === 0) {
      return "";
    }

    const color = this.skyfieldColorsService.readColor(
      options.eclipticColor,
      DEFAULT_OPTIONS.eclipticColor,
    );
    const ticks = this.buildSignBoundaries({ signPie, signs: options.signs })
      .flatMap(({ points }) =>
        this.skyfieldProjectionService.splitIntoRuns(geometry, points),
      )
      .map((run) => this.skyfieldProjectionService.formatPolyline(run))
      .join("");
    const labels = this.buildSignLabels(options.signs).flatMap(
      ({ edge, glyph, point: skyPoint, sign }) => {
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

        return [
          `<g data-skyfield-upright="" data-x="${x}" data-y="${y}" data-sign="${sign}" data-sign-edge="${edge}" ` +
            `transform="translate(${x} ${y})">` +
            `<text x="0" y="5" text-anchor="middle" fill="${color}" ` +
            `fill-opacity="${String(Math.min(1, Math.max(options.eclipticOpacity * 3, 0.72)))}" ` +
            `font-size="14" font-family="${SKYFIELD_SYMBOL_FONT}">${glyph}</text></g>`,
        ];
      },
    );
    const lineOpacity = signPie
      ? Math.min(1, Math.max(options.eclipticOpacity * 1.8, 0.28))
      : Math.min(1, Math.max(options.eclipticOpacity * 3, 0.6));
    const lineWidth = signPie
      ? Math.max(options.eclipticWidth, 1)
      : Math.max(options.eclipticWidth * 1.4, 1.4);
    const dashAttribute = signPie ? ' stroke-dasharray="4 6"' : "";

    return (
      `<g data-layer="sign-boundaries">` +
      `<g stroke="${color}" stroke-opacity="${String(lineOpacity)}" ` +
      `stroke-width="${String(lineWidth)}"${dashAttribute} fill="none" ` +
      `stroke-linecap="round" vector-effect="non-scaling-stroke">${ticks}</g>` +
      `${labels.join("")}</g>`
    );
  }

  /**
   * The ecliptic point at a longitude, as right ascension hours and
   * declination, via obliquity.
   */
  public toPoint(longitudeDegrees: number): SkyPoint {
    return this.skyfieldProjectionService.toEclipticPoint(longitudeDegrees, 0);
  }

  /**
   * The ecliptic's points from longitude 0 round to 360, the last the first.
   */
  public trace(stepDegrees = ECLIPTIC_STEP_DEGREES): SkyPoint[] {
    return this.skyfieldProjectionService.buildEclipticArc(0, 360, stepDegrees);
  }
}
