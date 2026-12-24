import { getRepositoryToken } from "@nestjs/typeorm";
import { beforeAll, describe, expect, it, vi } from "vitest";

import {
  Constellation,
  ConstellationBoundary,
  Star,
} from "@codebase/caelundas-db";
import { buildTestingModule } from "@codebase/testing/nestjs";

import { SkyfieldColorsService } from "./modules/skyfield-colors/skyfield-colors.service";
import { SkyfieldLinesService } from "./modules/skyfield-lines/skyfield-lines.service";
import { SkyfieldCatalogService } from "./skyfield-catalog.service";

import type { GraphQLData } from "@codebase/interface";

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

const BORDER: BoundaryRow = {
  firstConstellationId: "Dra",
  points: [
    [11, 60],
    [11, 61],
  ],
  secondConstellationId: "UMa",
  sequence: 0,
};

/** Answers star, constellation and border reads with the fixtures above. */
const providers = [
  ...[
    [Star, STARS] as const,
    [Constellation, [URSA_MAJOR, DRACO, SCORPIUS]] as const,
    [ConstellationBoundary, [BORDER]] as const,
  ].map(([entity, rows]) => ({
    provide: getRepositoryToken(entity),
    useValue: { find: vi.fn<() => Promise<unknown>>().mockResolvedValue(rows) },
  })),
  SkyfieldColorsService,
  SkyfieldLinesService,
];

describe(SkyfieldCatalogService, () => {
  let service: SkyfieldCatalogService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(SkyfieldCatalogService, {
      providers,
    }));
    await service.onModuleInit();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SkyfieldCatalogService, {
      providers,
    });

    expect(instance).toBeInstanceOf(SkyfieldCatalogService);
  });

  it("refuses to hand out a catalog before it is loaded", async () => {
    const { instance } = await buildTestingModule(SkyfieldCatalogService, {
      providers,
    });

    expect(() => instance.catalog).toThrow("not loaded");
  });

  it("serves the stars colored, brightest first", () => {
    expect(
      service.catalog.stars.map(({ hipparcosNumber }) => hipparcosNumber),
    ).toStrictEqual([32_349, 69_673, 62_956, 54_061]);
    expect(service.catalog.stars[0]).toStrictEqual({
      color: "#cad7ff",
      colorIndex: 0,
      declinationDegrees: -16.7,
      hipparcosNumber: 32_349,
      magnitude: -1.46,
      name: null,
      rightAscensionHours: 6.75,
    });
  });

  it("lists every named star, in a figure or not", () => {
    expect(service.catalog.namedStars.map(({ name }) => name)).toStrictEqual([
      "Arcturus",
      "Alioth",
      "Dubhe",
    ]);
  });

  it("sums up each constellation's figure", () => {
    const [ursaMajor, , scorpius] = service.catalog.constellations;

    expect(ursaMajor).toMatchObject({
      brightestMagnitude: 1.77,
      designation: "UMa",
      edgeCount: 1,
      faintestMagnitude: 1.8,
      starCount: 2,
    });
    expect(ursaMajor?.stars.map(({ name }) => name)).toStrictEqual([
      "Alioth",
      "Dubhe",
    ]);
    expect(scorpius).toMatchObject({
      brightestMagnitude: undefined,
      isZodiac: true,
      starCount: 0,
    });
  });

  it("traces the figures, skipping an edge without both stars", () => {
    const { segments } = service.catalog;

    expect(segments.map(({ designation }) => designation)).toStrictEqual([
      "UMa",
    ]);
    expect(segments[0]?.points[0]).toStrictEqual([11.06, 61.7]);
    expect(segments[0]?.points.at(-1)).toStrictEqual([12.9, 56.4]);
  });

  it("traces the borders between their two constellations", () => {
    expect(service.catalog.boundaries).toStrictEqual([
      {
        firstConstellationId: "Dra",
        points: [
          [11, 60],
          [11, 60.5],
          [11, 61],
        ],
        secondConstellationId: "UMa",
      },
    ]);
  });
});
