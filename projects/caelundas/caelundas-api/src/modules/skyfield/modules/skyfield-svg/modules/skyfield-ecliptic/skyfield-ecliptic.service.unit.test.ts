import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { SkyfieldColorsService } from "../../../skyfield-colors/skyfield-colors.service";
import { SkyfieldProjectionService } from "../skyfield-projection/skyfield-projection.service";

import { SkyfieldEclipticService } from "./skyfield-ecliptic.service";

import type { EclipticStyle, SkyGeometry } from "../../../../skyfield.types";

const STYLE: EclipticStyle = {
  eclipticColor: "#ffb877",
  eclipticOpacity: 0.5,
  eclipticWidth: 1,
};

/** Frame whose ring reaches past every ecliptic declination. */
const WIDE: SkyGeometry = {
  fieldOfView: { clamped: false, degrees: 20, limitDegrees: 40 },
  innerRadius: 100,
  outerRadius: 2000,
  poleX: 0,
  poleY: 0,
  scale: 1000,
};

describe(SkyfieldEclipticService, () => {
  let service: SkyfieldEclipticService;

  const providers = [SkyfieldColorsService, SkyfieldProjectionService];

  beforeAll(async () => {
    const built = await buildTestingModule(SkyfieldEclipticService, {
      providers,
    });

    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SkyfieldEclipticService, {
      providers,
    });

    expect(instance).toBeInstanceOf(SkyfieldEclipticService);
  });

  describe("toPoint", () => {
    it("starts at the March equinox, on the equator at 0 hours", () => {
      const [rightAscension, declination] = service.toPoint(0);

      expect(rightAscension).toBeCloseTo(0, 6);
      expect(declination).toBeCloseTo(0, 6);
    });

    it("reaches the obliquity north at 6 hours and south at 18", () => {
      const [northHours, north] = service.toPoint(90);
      const [southHours, south] = service.toPoint(270);

      expect(northHours).toBeCloseTo(6, 6);
      expect(north).toBeCloseTo(23.44, 6);
      expect(southHours).toBeCloseTo(18, 6);
      expect(south).toBeCloseTo(-23.44, 6);
    });

    it("crosses the equator again at 12 hours", () => {
      const [rightAscension, declination] = service.toPoint(180);

      expect(rightAscension).toBeCloseTo(12, 6);
      expect(declination).toBeCloseTo(0, 6);
    });
  });

  describe("trace", () => {
    it("closes the circle every five degrees of longitude", () => {
      const points = service.trace();

      expect(points).toHaveLength(73);
      expect(points.at(-1)?.[1]).toBeCloseTo(points[0]?.[1] ?? Number.NaN, 6);
    });
  });

  describe("formatEcliptic", () => {
    it("draws a dashed path in its own color, opacity and width", () => {
      const markup = service.formatEcliptic(WIDE, STYLE);

      expect(markup).toMatch(
        /^<g data-layer="ecliptic" stroke="#ffb877" stroke-opacity="0.5" stroke-width="1"[^>]*stroke-dasharray/u,
      );
      expect(markup).toContain("<polyline");
    });

    it("draws nothing when the window never shows it", () => {
      expect(service.formatEcliptic({ ...WIDE, outerRadius: 400 }, STYLE)).toBe(
        "",
      );
    });
  });

  describe("formatMapBoundary", () => {
    it("draws the outer full-dome boundary circle", () => {
      const markup = service.formatMapBoundary(WIDE, STYLE);

      expect(markup).toContain('data-layer="map-boundary"');
      expect(markup).toContain("<circle");
    });
  });

  describe("formatSignBoundaries", () => {
    it("draws perpendicular boundary ticks and paired start/end upright sign glyphs for all signs", () => {
      const markup = service.formatSignBoundaries(WIDE, {
        ...STYLE,
        signs: ["all"],
      });

      expect(markup).toContain('data-layer="sign-boundaries"');
      expect(markup).toContain('data-sign="aries" data-sign-edge="start"');
      expect(markup).toContain('data-sign="aries" data-sign-edge="end"');
      expect(markup).toContain("<polyline");
    });

    it("draws full-sky dashed pie divisions for selected signs and omits empty sets", () => {
      expect(service.formatSignBoundaries(WIDE, { ...STYLE, signs: [] })).toBe(
        "",
      );

      const pie = service.formatSignBoundaries(WIDE, {
        ...STYLE,
        signPie: true,
        signs: ["aries"],
      });

      expect(pie).toContain('stroke-dasharray="4 6"');
      expect(pie).toContain('data-sign="aries" data-sign-edge="start"');
      expect(pie).toContain('data-sign="aries" data-sign-edge="end"');
      expect(pie).not.toContain('data-sign="taurus"');
    });

    it("skips glyphs that fall outside the visible ring", () => {
      const markup = service.formatSignBoundaries(
        { ...WIDE, outerRadius: 10 },
        { ...STYLE, signs: ["aries"] },
      );

      expect(markup).not.toContain('data-sign="aries"');
    });
  });

  describe("formatBodies and formatAspects", () => {
    const sun = {
      color: "#ffd166",
      declinationDegrees: 20,
      eclipticLongitudeDegrees: 90,
      glyph: "☉\uFE0E",
      name: "Sun",
      radius: 7,
      rightAscensionHours: 6,
      signDegrees: 0,
      signName: "Cancer",
      slug: "sun",
    };
    const moon = {
      color: "#e2e8f0",
      declinationDegrees: 20,
      eclipticLongitudeDegrees: 210,
      glyph: "☽\uFE0E",
      name: "Moon",
      radius: 6,
      rightAscensionHours: 14,
      signDegrees: 0,
      signName: "Scorpio",
      slug: "moon",
    };

    it("draws upright body markers and skips bodies outside the visible ring", () => {
      expect(service.formatBodies(WIDE, [])).toBe("");
      expect(service.formatBodies({ ...WIDE, outerRadius: 10 }, [sun])).toBe(
        "",
      );

      const markup = service.formatBodies(WIDE, [sun, moon]);

      expect(markup).toContain('data-layer="bodies"');
      expect(markup).toContain('data-body="sun"');
      expect(markup).toContain('data-body="moon"');
    });

    it("draws each body as a single disc with no ring around it", () => {
      const markup = service.formatBodies(WIDE, [sun, moon]);

      expect(markup.match(/<circle r="[^"]+"/gu)).toStrictEqual([
        '<circle r="7.0"',
        '<circle r="6.0"',
      ]);
    });

    it("draws major and minor aspects with body references and skips off-ring pairs", () => {
      const major = {
        actualAngleDegrees: 120.2,
        bodyA: sun,
        bodyB: moon,
        color: "#60a5fa",
        exactAngleDegrees: 120,
        glyph: "△\uFE0E",
        group: "major" as const,
        name: "Trine",
        orbDegrees: 0.2,
        slug: "trine",
      };
      const minor = {
        ...major,
        actualAngleDegrees: 150.1,
        exactAngleDegrees: 150,
        group: "minor" as const,
        name: "Quincunx",
        slug: "quincunx",
      };

      const specialty = {
        ...major,
        actualAngleDegrees: 72.1,
        exactAngleDegrees: 72,
        group: "specialty" as const,
        name: "Quintile",
        slug: "quintile",
      };
      const compound = {
        ...major,
        compoundSlug: "grand_trine",
        group: "compound" as const,
      };

      expect(service.formatAspects(WIDE, [])).toBe("");
      expect(service.formatAspects({ ...WIDE, outerRadius: 10 }, [major])).toBe(
        "",
      );

      const markup = service.formatAspects(WIDE, [
        major,
        minor,
        specialty,
        compound,
      ]);

      expect(markup).toContain('data-layer="aspects"');
      expect(markup).toContain('data-aspect="trine" data-aspect-name="Trine"');
      expect(markup).toContain('data-angle="120.2"');
      expect(markup).toContain('data-compound="grand_trine"');
      expect(markup).toContain('data-body-a="sun"');
      expect(markup).toContain('data-body-b="moon"');
      expect(markup).toContain('stroke-dasharray="4 4"');
      expect(markup).toContain('stroke-dasharray="2 3"');
      expect(markup).toContain('stroke-width="2"');
    });
  });
});
