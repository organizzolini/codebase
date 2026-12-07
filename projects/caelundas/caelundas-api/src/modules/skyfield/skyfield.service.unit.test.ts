import { getRepositoryToken } from "@nestjs/typeorm";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { Constellation, ConstellationEdge, Star } from "@codebase/caelundas-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { SkyfieldEclipticService } from "./modules/astronomy/skyfield-ecliptic.service";
import { SkyfieldProjectionService } from "./modules/astronomy/skyfield-projection.service";
import { SkyfieldSiderealTimeService } from "./modules/astronomy/skyfield-sidereal-time.service";
import { SkyfieldColorsService } from "./modules/drawing/skyfield-colors.service";
import { SkyfieldLinesService } from "./modules/drawing/skyfield-lines.service";
import { SkyfieldStarsService } from "./modules/drawing/skyfield-stars.service";
import { SkyfieldSvgService } from "./modules/drawing/skyfield-svg.service";
import { SkyfieldViewService } from "./modules/drawing/skyfield-view.service";
import { SkyfieldInput } from "./modules/options/skyfield-input.entities";
import { SkyfieldInputService } from "./modules/options/skyfield-input.service";
import { SkyfieldOptionsService } from "./modules/options/skyfield-options.service";
import { SKYFIELD_CACHE_SIZE } from "./skyfield.constants";
import { SkyfieldService } from "./skyfield.service";

// 🌟 Fixtures

/** Stars out of brightness order, as a database may hand them back. */
const DUBHE: Star = Object.assign(new Star(), {
  colorIndex: 0.6,
  declinationDegrees: 61.7,
  hipparcosNumber: 54_061,
  magnitude: 1.8,
  rightAscensionHours: 11.06,
});

const ALIOTH: Star = Object.assign(new Star(), {
  colorIndex: 0.3,
  declinationDegrees: 56.4,
  hipparcosNumber: 62_956,
  magnitude: 1.77,
  rightAscensionHours: 12.9,
});

const STARS: Star[] = [
  Object.assign(new Star(), {
    colorIndex: 1.2,
    declinationDegrees: 19.2,
    hipparcosNumber: 69_673,
    magnitude: -0.05,
    rightAscensionHours: 14.26,
  }),
  Object.assign(new Star(), {
    colorIndex: 0,
    declinationDegrees: -16.7,
    hipparcosNumber: 32_349,
    magnitude: -1.46,
    rightAscensionHours: 6.75,
  }),
  DUBHE,
  ALIOTH,
];

const URSA_MAJOR: Constellation = Object.assign(new Constellation(), {
  designation: "UMa",
  edges: [
    Object.assign(new ConstellationEdge(), {
      constellationId: "UMa",
      source: DUBHE,
      sourceNode: 54_061,
      target: ALIOTH,
      targetNode: 62_956,
    }),
  ],
  isZodiac: false,
  name: "Ursa Major",
});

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

describe(SkyfieldService, () => {
  let service: SkyfieldService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(SkyfieldService, {
      providers: PROVIDERS,
    }));
    await service.onModuleInit();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SkyfieldService, {
      providers: PROVIDERS,
    });

    expect(instance).toBeInstanceOf(SkyfieldService);
  });

  it("loads the stars from the database as rows, brightest first", () => {
    expect.hasAssertions();

    expect(service.catalog.stars).toStrictEqual([
      [6.75, -16.7, -1.46, 0],
      [14.26, 19.2, -0.05, 1.2],
      [12.9, 56.4, 1.77, 0.3],
      [11.06, 61.7, 1.8, 0.6],
    ]);
  });

  it("loads the constellation figures from the database as segments", () => {
    expect.hasAssertions();

    expect(service.catalog.segments).toStrictEqual([
      {
        from: [11.06, 61.7],
        name: "Ursa Major",
        to: [12.9, 56.4],
        zodiac: false,
      },
    ]);
  });

  it("refuses to hand out a catalog before it is loaded", async () => {
    expect.hasAssertions();

    const { instance: fresh } = await buildTestingModule(SkyfieldService, {
      providers: PROVIDERS,
    });

    expect(() => fresh.catalog).toThrow("not loaded");
  });

  it("builds a sky from the loaded catalog", () => {
    expect.hasAssertions();

    expect(
      service.build(
        Object.assign(new SkyfieldInput(), { height: 600, width: 800 }),
      ).svg,
    ).toContain('viewBox="0 0 832 640"');
  });

  it("refuses input the builder cannot draw", () => {
    expect.hasAssertions();

    expect(() =>
      service.build(
        Object.assign(new SkyfieldInput(), { height: 0, width: 800 }),
      ),
    ).toThrow("height");
  });

  it("hands back the same sky for requests that name the same snapped sky", () => {
    expect.hasAssertions();

    const first = service.build(
      Object.assign(new SkyfieldInput(), {
        height: 690,
        time: new Date("2026-03-20T04:30:01Z"),
        width: 1090,
      }),
    );
    const second = service.build(
      Object.assign(new SkyfieldInput(), {
        constellations: ["zodiac"],
        height: 700,
        time: new Date("2026-03-20T04:30:59Z"),
        width: 1100,
      }),
    );

    expect(second).toBe(first);
  });

  it("forgets the least recently used sky once the cache is full", () => {
    expect.hasAssertions();

    const oldest = service.build(
      Object.assign(new SkyfieldInput(), { height: 64, width: 64 }),
    );

    for (let width = 128; width < 128 + SKYFIELD_CACHE_SIZE * 64; width += 64) {
      service.build(Object.assign(new SkyfieldInput(), { height: 64, width }));
    }

    expect(
      service.build(
        Object.assign(new SkyfieldInput(), { height: 64, width: 64 }),
      ),
    ).not.toBe(oldest);
  });

  it("keeps a sky that is used again", () => {
    expect.hasAssertions();

    const kept = service.build(
      Object.assign(new SkyfieldInput(), { height: 64, width: 8192 }),
    );

    for (let width = 64; width < (SKYFIELD_CACHE_SIZE + 10) * 64; width += 64) {
      service.build(Object.assign(new SkyfieldInput(), { height: 128, width }));
      service.build(
        Object.assign(new SkyfieldInput(), { height: 64, width: 8192 }),
      );
    }

    expect(
      service.build(
        Object.assign(new SkyfieldInput(), { height: 64, width: 8192 }),
      ),
    ).toBe(kept);
  });
});
