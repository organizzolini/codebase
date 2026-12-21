import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { DEFAULT_OPTIONS } from "../../../../skyfield.constants";
import { SkyfieldColorsService } from "../../../skyfield-colors/skyfield-colors.service";
import { SkyfieldProjectionService } from "../skyfield-projection/skyfield-projection.service";

import { SkyfieldBoundariesService } from "./skyfield-boundaries.service";

import type {
  BoundaryStyle,
  ConstellationBoundaryLine,
  SkyGeometry,
  SkyPoint,
} from "../../../../skyfield.types";

const STYLE: BoundaryStyle = {
  boundaryColor: "#ffffff",
  boundaryOpacity: 0.12,
  boundaryWidth: 0.8,
};

const GEOMETRY: SkyGeometry = {
  fieldOfView: { clamped: false, degrees: 20, limitDegrees: 40 },
  innerRadius: 10,
  outerRadius: 2000,
  poleX: 0,
  poleY: 0,
  scale: 1000,
};

/**
 * A border between two imaginary constellations through the given points.
 */
function createBoundary(points: SkyPoint[]): ConstellationBoundaryLine {
  return {
    first: { name: "One", zodiac: false },
    points,
    second: { name: "Two", zodiac: false },
  };
}

describe(SkyfieldBoundariesService, () => {
  let service: SkyfieldBoundariesService;

  const providers = [SkyfieldColorsService, SkyfieldProjectionService];

  beforeAll(async () => {
    const built = await buildTestingModule(SkyfieldBoundariesService, {
      providers,
    });

    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SkyfieldBoundariesService, {
      providers,
    });

    expect(instance).toBeInstanceOf(SkyfieldBoundariesService);
  });

  describe("interpolatePolyline", () => {
    it("steps across right ascension 0h the short way, never through 12h", () => {
      const points = service.interpolatePolyline([
        [23, 10],
        [0.5, 10],
      ]);
      const hours = points.map(([hour]) => hour);

      expect(hours[0]).toBe(23);
      expect(hours.at(-1)).toBe(0.5);
      expect(points.length).toBeGreaterThan(3);
      expect(hours.every((hour) => hour >= 23 || hour <= 0.5)).toBe(true);
    });

    it("keeps right ascension within a day when stepping west across 0h", () => {
      const points = service.interpolatePolyline([
        [0.5, 10],
        [23, 10],
      ]);
      const hours = points.map(([hour]) => hour);

      expect(hours[0]).toBe(0.5);
      expect(hours.at(-1)).toBeCloseTo(23);
      expect(points.length).toBeGreaterThan(3);
      expect(hours.every((hour) => hour >= 0 && hour < 24)).toBe(true);
      expect(hours.every((hour) => hour >= 23 || hour <= 0.5)).toBe(true);
    });

    it("keeps a polar east-west border near its declination instead of cutting across the pole", () => {
      const points = service.interpolatePolyline([
        [8.7, 86],
        [14.2, 86],
      ]);

      const hours = points.map(([hour]) => hour);

      expect(points.length).toBeGreaterThan(10);
      expect(points.every(([, declination]) => declination === 86)).toBe(true);
      expect(
        hours.slice(1, -1).every((hour) => hour > 8.7 && hour < 14.2),
      ).toBe(true);
      expect(hours.at(-1)).toBeCloseTo(14.2);
      expect(
        hours.every(
          (hour, index) =>
            index === 0 || (hour - (hours[index - 1] ?? hour)) * 15 <= 2,
        ),
      ).toBe(true);
    });

    it("does not repeat the vertex where two edges join", () => {
      const points = service.interpolatePolyline([
        [1, 10],
        [1, 12],
        [1, 14],
      ]);

      expect(points).toStrictEqual([
        [1, 10],
        [1, 12],
        [1, 14],
      ]);
    });

    it("returns a lone vertex as it is and nothing for nothing", () => {
      expect(service.interpolatePolyline([[3, 4]])).toStrictEqual([[3, 4]]);
      expect(service.interpolatePolyline([])).toStrictEqual([]);
    });
  });

  describe("formatBoundaries", () => {
    it("draws a visible border as a styled boundaries layer", () => {
      const markup = service.formatBoundaries(
        GEOMETRY,
        [
          createBoundary([
            [2, 50],
            [3, 45],
          ]),
        ],
        STYLE,
      );

      expect(markup).toMatch(
        /^<g data-layer="boundaries" stroke="#ffffff" stroke-opacity="0.12" stroke-width="0.8" [^>]*stroke-dasharray="2 4"[^>]*><polyline points="[^"]+"\/><\/g>$/u,
      );
    });

    it("returns nothing for no borders", () => {
      expect(service.formatBoundaries(GEOMETRY, [], STYLE)).toBe("");
    });

    it("returns nothing when every border lies outside the visible ring", () => {
      const markup = service.formatBoundaries(
        GEOMETRY,
        [
          createBoundary([
            [2, -80],
            [3, -85],
          ]),
        ],
        STYLE,
      );

      expect(markup).toBe("");
    });

    it("splits a border where it leaves the visible ring", () => {
      const markup = service.formatBoundaries(
        GEOMETRY,
        [
          createBoundary([
            [2, 50],
            [2, -80],
            [2, 50],
          ]),
        ],
        STYLE,
      );

      expect(markup.match(/<polyline/gu)).toHaveLength(2);
    });

    it("falls back to the default color when the given one is not a color", () => {
      const markup = service.formatBoundaries(
        GEOMETRY,
        [
          createBoundary([
            [2, 50],
            [3, 45],
          ]),
        ],
        { ...STYLE, boundaryColor: '"><script>' },
      );

      expect(markup).toContain(`stroke="${DEFAULT_OPTIONS.boundaryColor}"`);
      expect(markup).not.toContain("<script>");
    });
  });
});
