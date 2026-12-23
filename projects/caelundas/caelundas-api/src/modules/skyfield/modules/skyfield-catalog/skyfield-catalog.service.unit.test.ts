import { getRepositoryToken } from "@nestjs/typeorm";
import { beforeAll, describe, expect, it, vi } from "vitest";

import {
  Constellation,
  ConstellationBoundary,
  Star,
} from "@codebase/caelundas-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { SKYFIELD_CACHE_SIZE } from "../../skyfield.constants";
import { SkyfieldCompoundAspectsService } from "../skyfield-aspects/modules/skyfield-compound-aspects/skyfield-compound-aspects.service";
import { SkyfieldAspectsService } from "../skyfield-aspects/skyfield-aspects.service";
import { SkyfieldBodiesService } from "../skyfield-bodies/skyfield-bodies.service";
import { SkyfieldColorsService } from "../skyfield-colors/skyfield-colors.service";
import { SkyfieldInputService } from "../skyfield-input/skyfield-input.service";
import { SkyfieldSiderealTimeService } from "../skyfield-sidereal-time/skyfield-sidereal-time.service";
import { SkyfieldSkyService } from "../skyfield-sky/skyfield-sky.service";
import { SkyfieldAlmanacService } from "../skyfield-svg/modules/skyfield-almanac/skyfield-almanac.service";
import { SkyfieldBoundariesService } from "../skyfield-svg/modules/skyfield-boundaries/skyfield-boundaries.service";
import { SkyfieldEclipticService } from "../skyfield-svg/modules/skyfield-ecliptic/skyfield-ecliptic.service";
import { SkyfieldLinesService } from "../skyfield-svg/modules/skyfield-lines/skyfield-lines.service";
import { SkyfieldOptionsService } from "../skyfield-svg/modules/skyfield-options/skyfield-options.service";
import { SkyfieldProjectionService } from "../skyfield-svg/modules/skyfield-projection/skyfield-projection.service";
import { SkyfieldStarsService } from "../skyfield-svg/modules/skyfield-stars/skyfield-stars.service";
import { SkyfieldViewService } from "../skyfield-svg/modules/skyfield-view/skyfield-view.service";
import { SkyfieldSvgService } from "../skyfield-svg/skyfield-svg.service";

import { SkyfieldCatalogService } from "./skyfield-catalog.service";

import type { GraphQLData } from "@codebase/interface";
import type { Provider } from "@nestjs/common";

/** A border row without its relations, as the fixtures write it. */
type BoundaryRow = Omit<
  ConstellationBoundary,
  "firstConstellation" | "secondConstellation"
>;

// 🌟 Fixtures

/** Stars out of brightness order, as a database may hand them back. */
const DUBHE: GraphQLData<Star> = {
  colorIndex: 0.6,
  declinationDegrees: 61.7,
  hipparcosNumber: 54_061,
  magnitude: 1.8,
  name: "Dubhe",
  rightAscensionHours: 11.06,
};

const ALIOTH: GraphQLData<Star> = {
  colorIndex: 0.3,
  declinationDegrees: 56.4,
  hipparcosNumber: 62_956,
  magnitude: 1.77,
  name: "Alioth",
  rightAscensionHours: 12.9,
};

const STARS: GraphQLData<Star>[] = [
  {
    colorIndex: 1.2,
    declinationDegrees: 19.2,
    hipparcosNumber: 69_673,
    magnitude: -0.05,
    name: "Arcturus",
    rightAscensionHours: 14.26,
  },
  {
    colorIndex: 0,
    declinationDegrees: -16.7,
    hipparcosNumber: 32_349,
    magnitude: -1.46,
    name: null,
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

/** Its one edge ends on a star the database lacks. */
const DRACO: GraphQLData<Constellation> = {
  designation: "Dra",
  edges: [
    {
      constellationId: "Dra",
      source: DUBHE,
      sourceNode: 54_061,
      targetNode: 1,
    },
  ],
  isZodiac: false,
  name: "Draco",
};

const SCORPIUS: GraphQLData<Constellation> = {
  designation: "Sco",
  edges: [],
  isZodiac: true,
  name: "Scorpius",
};

/** A border between Ursa Major and Draco, and one between Draco and Scorpius. */
const BOUNDARIES: BoundaryRow[] = [
  {
    firstConstellationId: "Dra",
    points: [
      [11, 60],
      [12, 60],
    ],
    secondConstellationId: "UMa",
    sequence: 0,
  },
  {
    firstConstellationId: "Dra",
    points: [
      [16, 30],
      [17, 30],
    ],
    secondConstellationId: "Sco",
    sequence: 0,
  },
  {
    firstConstellationId: "Dra",
    points: [
      [1, 1],
      [2, 2],
    ],
    secondConstellationId: "Missing",
    sequence: 0,
  },
];

/** Answers star, constellation and border reads with the fixtures above. */
function repositoriesOf(boundaries: ConstellationBoundary[]): Provider[] {
  return [
    {
      provide: getRepositoryToken(Star),
      useValue: {
        find: vi.fn<() => Promise<Star[]>>().mockResolvedValue(STARS),
      },
    },
    {
      provide: getRepositoryToken(Constellation),
      useValue: {
        find: vi
          .fn<() => Promise<Constellation[]>>()
          .mockResolvedValue([URSA_MAJOR, DRACO, SCORPIUS]),
      },
    },
    {
      provide: getRepositoryToken(ConstellationBoundary),
      useValue: {
        find: vi
          .fn<() => Promise<BoundaryRow[]>>()
          .mockResolvedValue(boundaries),
      },
    },
  ];
}

const repositories = repositoriesOf(BOUNDARIES);

const PROVIDERS = [
  SkyfieldAlmanacService,
  SkyfieldAspectsService,
  SkyfieldBodiesService,
  SkyfieldCompoundAspectsService,
  SkyfieldColorsService,
  SkyfieldBoundariesService,
  SkyfieldEclipticService,
  SkyfieldInputService,
  SkyfieldLinesService,
  SkyfieldOptionsService,
  SkyfieldProjectionService,
  SkyfieldSiderealTimeService,
  SkyfieldSkyService,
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
      [6.75, -16.7, -1.46, 0, 32_349, null],
      [14.26, 19.2, -0.05, 1.2, 69_673, "Arcturus"],
      [12.9, 56.4, 1.77, 0.3, 62_956, "Alioth"],
      [11.06, 61.7, 1.8, 0.6, 54_061, "Dubhe"],
    ]);
  });

  it("names the stars of each constellation figure", () => {
    expect.hasAssertions();

    expect(
      service.catalog.constellations
        .find(({ designation }) => designation === "UMa")
        ?.stars.map(({ name }) => name),
    ).toStrictEqual(["Alioth", "Dubhe"]);
  });

  it("lists every named star, in a figure or not, brightest first", () => {
    expect.hasAssertions();

    expect(
      service
        .build({ constellations: ["none"], height: 600, width: 800 })
        .namedStars.map(({ hipparcosNumber, name }) => [hipparcosNumber, name]),
    ).toStrictEqual([
      [69_673, "Arcturus"],
      [62_956, "Alioth"],
      [54_061, "Dubhe"],
    ]);
  });

  it("loads the figures as segments, skipping an edge without both stars", () => {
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

  it("returns figures, borders and no stars whatever is hidden from the SVG", () => {
    expect.hasAssertions();

    const { sky } = service.build({
      boundaries: false,
      constellations: ["all"],
      height: 600,
      lines: false,
      showStars: false,
      width: 800,
    });

    expect(sky.constellationSegments.length).toBeGreaterThan(0);
    expect(
      sky.constellationBoundaries.map(
        ({ firstConstellationId, secondConstellationId }) => [
          firstConstellationId,
          secondConstellationId,
        ],
      ),
    ).toStrictEqual([
      ["Dra", "UMa"],
      ["Dra", "Sco"],
    ]);
    expect(sky.stars).toStrictEqual([]);
  });

  it("loads the borders with both designations resolved, skipping unknown ones", () => {
    expect.hasAssertions();

    expect(service.catalog.boundaries).toStrictEqual([
      {
        first: { name: "Draco", zodiac: false },
        firstConstellationId: "Dra",
        points: [
          [11, 60],
          [12, 60],
        ],
        second: { name: "Ursa Major", zodiac: false },
        secondConstellationId: "UMa",
        sequence: 0,
      },
      {
        first: { name: "Draco", zodiac: false },
        firstConstellationId: "Dra",
        points: [
          [16, 30],
          [17, 30],
        ],
        second: { name: "Scorpius", zodiac: true },
        secondConstellationId: "Sco",
        sequence: 0,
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

  it("loads an empty border table and draws no border layer", async () => {
    expect.hasAssertions();

    const { instance: empty } = await buildTestingModule(
      SkyfieldCatalogService,
      {
        providers: [...PROVIDERS.slice(0, -3), ...repositoriesOf([])],
      },
    );

    await empty.onModuleInit();

    expect(empty.catalog.boundaries).toStrictEqual([]);
    expect(
      empty.build({ boundaries: true, height: 600, width: 800 }).svg,
    ).not.toContain('data-layer="boundaries"');
  });

  it("draws borders without figures when lines are off", () => {
    expect.hasAssertions();

    const built = service.build({
      boundaries: true,
      constellations: ["zodiac"],
      height: 600,
      lines: false,
      width: 800,
    });

    expect(built.svg).toContain('data-layer="boundaries"');
    expect(built.measurements.segmentsDrawn).toBe(0);
  });

  it("draws neither figures nor borders for none", () => {
    expect.hasAssertions();

    const built = service.build({
      boundaries: true,
      constellations: ["none"],
      height: 600,
      width: 800,
    });

    expect(built.svg).not.toContain('data-layer="boundaries"');
    expect(built.measurements.segmentsDrawn).toBe(0);
  });

  it("draws no borders unless asked", () => {
    expect.hasAssertions();

    expect(
      service.build({ constellations: ["all"], height: 600, width: 800 }).svg,
    ).not.toContain('data-layer="boundaries"');
  });

  it("keeps skies apart whose lines or borders differ", () => {
    expect.hasAssertions();

    const base = { height: 600, time: NOON, width: 800 };

    expect(service.build({ ...base, lines: false })).not.toBe(
      service.build({ ...base, lines: true }),
    );
    expect(service.build({ ...base, boundaries: true })).not.toBe(
      service.build({ ...base, boundaries: false }),
    );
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
