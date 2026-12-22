import { getRepositoryToken } from "@nestjs/typeorm";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { Constellation, Star } from "@codebase/caelundas-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { SKYFIELD_CACHE_SIZE } from "../../skyfield.constants";
import { SkyfieldCompoundAspectsService } from "../skyfield-aspects/modules/skyfield-compound-aspects/skyfield-compound-aspects.service";
import { SkyfieldAspectsService } from "../skyfield-aspects/skyfield-aspects.service";
import { SkyfieldBodiesService } from "../skyfield-bodies/skyfield-bodies.service";
import { SkyfieldColorsService } from "../skyfield-colors/skyfield-colors.service";
import { SkyfieldInputService } from "../skyfield-input/skyfield-input.service";
import { SkyfieldSiderealTimeService } from "../skyfield-sidereal-time/skyfield-sidereal-time.service";
import { SkyfieldAlmanacService } from "../skyfield-svg/modules/skyfield-almanac/skyfield-almanac.service";
import { SkyfieldEclipticService } from "../skyfield-svg/modules/skyfield-ecliptic/skyfield-ecliptic.service";
import { SkyfieldLinesService } from "../skyfield-svg/modules/skyfield-lines/skyfield-lines.service";
import { SkyfieldOptionsService } from "../skyfield-svg/modules/skyfield-options/skyfield-options.service";
import { SkyfieldProjectionService } from "../skyfield-svg/modules/skyfield-projection/skyfield-projection.service";
import { SkyfieldStarsService } from "../skyfield-svg/modules/skyfield-stars/skyfield-stars.service";
import { SkyfieldViewService } from "../skyfield-svg/modules/skyfield-view/skyfield-view.service";
import { SkyfieldSvgService } from "../skyfield-svg/skyfield-svg.service";

import { SkyfieldCatalogService } from "./skyfield-catalog.service";

import type { GraphQLData } from "@codebase/interface";

// 🌟 Fixtures

/** Stars out of brightness order, as a database may hand them back. */
const DUBHE: GraphQLData<Star> = {
  colorIndex: 0.6,
  declinationDegrees: 61.7,
  hipparcosNumber: 54_061,
  magnitude: 1.8,
  rightAscensionHours: 11.06,
};

const ALIOTH: GraphQLData<Star> = {
  colorIndex: 0.3,
  declinationDegrees: 56.4,
  hipparcosNumber: 62_956,
  magnitude: 1.77,
  rightAscensionHours: 12.9,
};

const STARS: GraphQLData<Star>[] = [
  {
    colorIndex: 1.2,
    declinationDegrees: 19.2,
    hipparcosNumber: 69_673,
    magnitude: -0.05,
    rightAscensionHours: 14.26,
  },
  {
    colorIndex: 0,
    declinationDegrees: -16.7,
    hipparcosNumber: 32_349,
    magnitude: -1.46,
    rightAscensionHours: 6.75,
  },
  DUBHE,
  ALIOTH,
];

const URSA_MAJOR: GraphQLData<Constellation> = {
  designation: "UMa",
  edges: [
    {
      constellationId: "UMa",
      source: DUBHE,
      sourceNode: 54_061,
      target: ALIOTH,
      targetNode: 62_956,
    },
  ],
  isZodiac: false,
  name: "Ursa Major",
};

/** One instant for the cache tests, since a cached sky is keyed by its minute. */
const NOON = new Date("2026-03-20T12:00:00Z");

/** Answers star and constellation reads with the fixtures above. */
const repositories = [
  {
    provide: getRepositoryToken(Star),
    useValue: { find: vi.fn<() => Promise<Star[]>>().mockResolvedValue(STARS) },
  },
  {
    provide: getRepositoryToken(Constellation),
    useValue: {
      find: vi
        .fn<() => Promise<Constellation[]>>()
        .mockResolvedValue([URSA_MAJOR]),
    },
  },
];

const PROVIDERS = [
  SkyfieldAlmanacService,
  SkyfieldAspectsService,
  SkyfieldBodiesService,
  SkyfieldCompoundAspectsService,
  SkyfieldColorsService,
  SkyfieldEclipticService,
  SkyfieldInputService,
  SkyfieldLinesService,
  SkyfieldOptionsService,
  SkyfieldProjectionService,
  SkyfieldSiderealTimeService,
  SkyfieldStarsService,
  SkyfieldSvgService,
  SkyfieldViewService,
  ...repositories,
];

describe(SkyfieldCatalogService, () => {
  let service: SkyfieldCatalogService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(SkyfieldCatalogService, {
      providers: PROVIDERS,
    }));
    await service.onModuleInit();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SkyfieldCatalogService, {
      providers: PROVIDERS,
    });

    expect(instance).toBeInstanceOf(SkyfieldCatalogService);
  });

  it("loads the stars from the database as rows, brightest first", () => {
    expect.hasAssertions();

    expect(service.catalog.stars).toStrictEqual([
      [6.75, -16.7, -1.46, 0, 32_349],
      [14.26, 19.2, -0.05, 1.2, 69_673],
      [12.9, 56.4, 1.77, 0.3, 62_956],
      [11.06, 61.7, 1.8, 0.6, 54_061],
    ]);
  });

  it("loads the constellation figures from the database as segments", () => {
    expect.hasAssertions();

    expect(service.catalog.segments).toStrictEqual([
      {
        designation: "UMa",
        from: [11.06, 61.7],
        name: "Ursa Major",
        to: [12.9, 56.4],
        zodiac: false,
      },
    ]);
  });

  it("refuses to hand out a catalog before it is loaded", async () => {
    expect.hasAssertions();

    const { instance: fresh } = await buildTestingModule(
      SkyfieldCatalogService,
      {
        providers: PROVIDERS,
      },
    );

    expect(() => fresh.catalog).toThrow("not loaded");
  });

  it("builds a sky from the loaded catalog", () => {
    expect.hasAssertions();

    const built = service.build({ height: 600, width: 800 });

    expect(built.svg).toContain('viewBox="0 0 832 640"');
  });

  it("refuses input the builder cannot draw", () => {
    expect.hasAssertions();

    expect(() => service.build({ height: 0, width: 800 })).toThrow("height");
  });

  it("hands back the same sky for requests that name the same snapped sky", () => {
    expect.hasAssertions();

    const first = service.build({
      height: 690,
      time: new Date("2026-03-20T04:30:01Z"),
      width: 1090,
    });
    const second = service.build({
      constellations: ["zodiac"],
      height: 700,
      time: new Date("2026-03-20T04:30:59Z"),
      width: 1100,
    });

    expect(second).toBe(first);
  });

  it("forgets the least recently used sky once the cache is full", () => {
    expect.hasAssertions();

    const oldest = service.build({ height: 64, time: NOON, width: 64 });

    for (let width = 128; width < 128 + SKYFIELD_CACHE_SIZE * 64; width += 64) {
      service.build({ height: 64, time: NOON, width });
    }

    expect(service.build({ height: 64, time: NOON, width: 64 })).not.toBe(
      oldest,
    );
  });

  it("keeps a sky that is used again", () => {
    expect.hasAssertions();

    const kept = service.build({ height: 64, time: NOON, width: 8192 });

    for (let width = 64; width < (SKYFIELD_CACHE_SIZE + 10) * 64; width += 64) {
      service.build({ height: 128, time: NOON, width });
      service.build({ height: 64, time: NOON, width: 8192 });
    }

    expect(service.build({ height: 64, time: NOON, width: 8192 })).toBe(kept);
  });

  it("hides stars when showStars is false and draws active aspects, wheel of the year, and subdivisions", () => {
    expect.hasAssertions();

    const built = service.build({
      aspects: ["all"],
      bodies: ["all"],
      fullDome: true,
      height: 700,
      showStars: false,
      time: new Date("2026-12-17T12:00:00Z"),
      width: 1100,
    });

    expect(built.measurements.starsDrawn).toBe(0);
    expect(built.svg).toContain('data-layer="aspects"');
    expect(built.svg).toContain("°</text>");

    const filtered = service.build({
      aspects: ["major"],
      bodies: ["sun", "moon", "unknown"],
      fullDome: true,
      height: 700,
      showStars: false,
      signs: ["aries", "decans", "halves"],
      time: new Date("2026-12-17T12:00:00Z"),
      wheel: ["quarters", "eighths", "autumn"],
      width: 1100,
    });

    expect(filtered.bodies).toHaveLength(2);
    expect(filtered.svg).toContain('data-sign="aries"');
    expect(filtered.svg).toContain('data-layer="sign-subdivisions"');
    expect(filtered.svg).toContain('data-layer="wheel-of-the-year"');

    const singleBody = service.build({
      aspects: ["major"],
      bodies: ["sun"],
      fullDome: true,
      height: 700,
      showStars: false,
      time: new Date("2026-12-17T12:00:00Z"),
      width: 1100,
    });

    expect(singleBody.svg).not.toContain('data-layer="aspects"');
  }, 15_000);
});
