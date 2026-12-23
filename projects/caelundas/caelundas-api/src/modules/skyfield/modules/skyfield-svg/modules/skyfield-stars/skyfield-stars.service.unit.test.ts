import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { DEFAULT_OPTIONS } from "../../../../skyfield.constants";
import { SkyfieldColorsService } from "../../../skyfield-colors/skyfield-colors.service";
import { SkyfieldProjectionService } from "../skyfield-projection/skyfield-projection.service";

import { SkyfieldStarsService } from "./skyfield-stars.service";

import type {
  RenderedStar,
  ResolvedSkyfieldOptions,
  SkyGeometry,
  StarRow,
} from "../../../../skyfield.types";

const GEOMETRY: SkyGeometry = {
  fieldOfView: { clamped: false, degrees: 20, limitDegrees: 40 },
  innerRadius: 100,
  outerRadius: 2000,
  poleX: 0,
  poleY: 0,
  scale: 1000,
};

function optionsFor(stars: readonly StarRow[]): ResolvedSkyfieldOptions {
  return {
    ...DEFAULT_OPTIONS,
    aspects: [],
    bodies: [],
    constellationBoundaries: [],
    constellationSegments: [],
    height: 700,
    latitudeDegrees: 40,
    localSiderealDegrees: 0,
    showStars: true,
    signPie: false,
    signs: [],
    signSubdivisions: { decans: false, halves: false },
    stars,
    wheel: {
      eighths: false,
      helios: false,
      hexadecans: false,
      quarters: false,
    },
    width: 1100,
  };
}

describe(SkyfieldStarsService, () => {
  let service: SkyfieldStarsService;

  const providers = [SkyfieldColorsService, SkyfieldProjectionService];

  beforeAll(async () => {
    const built = await buildTestingModule(SkyfieldStarsService, { providers });

    service = built.instance;
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SkyfieldStarsService, {
      providers,
    });

    expect(instance).toBeInstanceOf(SkyfieldStarsService);
  });

  describe("select", () => {
    it("leaves out stars fainter than the faintest magnitude", () => {
      expect.hasAssertions();

      const { inCatalog, rendered } = service.select(
        GEOMETRY,
        optionsFor([
          [3, 55, 1, 0.6],
          [3, 55, DEFAULT_OPTIONS.faintestMagnitude + 1, 0.6],
        ]),
      );

      expect(inCatalog).toBe(1);
      expect(rendered).toHaveLength(1);
    });

    it("attaches data-star metadata in full-dome mode with optional Hipparcos numbers and names", () => {
      expect.hasAssertions();

      const { rendered } = service.select(GEOMETRY, {
        ...optionsFor([
          [3, 55, 1, 0.6, 54_061, "Dubhe"],
          [3, 55, 2, 0.3],
        ]),
        fullDome: true,
      });

      expect(rendered[0]?.circle).toContain(
        'data-star="54061|1.00|3.000|55.00|0.60|Dubhe"',
      );
      expect(rendered[1]?.circle).toContain(
        'data-star="0|2.00|3.000|55.00|0.30"',
      );
    });
  });

  describe("formatGlowGroup", () => {
    it("groups the glows, or answers nothing when none is bright", () => {
      expect.hasAssertions();

      const bright: RenderedStar = {
        circle: "<c/>",
        colorBucket: 3,
        glow: "<g/>",
      };
      const dim: RenderedStar = {
        circle: "<c/>",
        colorBucket: 3,
        glow: undefined,
      };

      expect(service.formatGlowGroup([bright])).toBe(
        '<g fill="url(#star-glow)"><g/></g>',
      );
      expect(service.formatGlowGroup([dim])).toBe("");
    });
  });

  describe("formatStarGroups", () => {
    it("carries each color bucket in one group", () => {
      expect.hasAssertions();

      const star: RenderedStar = {
        circle: "<c/>",
        colorBucket: 3,
        glow: undefined,
      };
      const markup = service.formatStarGroups([star, star]);

      expect(markup.match(/<g /gu)).toHaveLength(1);
      expect(markup).toContain("<c/><c/>");
    });
  });
});
