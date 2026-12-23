import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { OBLIQUITY_DEGREES } from "../../skyfield.constants";
import { SkyfieldColorsService } from "../skyfield-colors/skyfield-colors.service";
import { SkyfieldInputService } from "../skyfield-input/skyfield-input.service";
import { SkyfieldAlmanacService } from "../skyfield-svg/modules/skyfield-almanac/skyfield-almanac.service";
import { SkyfieldBoundariesService } from "../skyfield-svg/modules/skyfield-boundaries/skyfield-boundaries.service";
import { SkyfieldEclipticService } from "../skyfield-svg/modules/skyfield-ecliptic/skyfield-ecliptic.service";
import { SkyfieldLinesService } from "../skyfield-svg/modules/skyfield-lines/skyfield-lines.service";
import { SkyfieldProjectionService } from "../skyfield-svg/modules/skyfield-projection/skyfield-projection.service";

import { SkyfieldSkyService } from "./skyfield-sky.service";

import type {
  SkyfieldCatalog,
  SkyfieldSkyRequest,
  SkyPoint,
  StarRow,
} from "../../skyfield.types";
import type { SkyfieldSkyEntity } from "./skyfield-sky.entities";
import type { SkyfieldSkyCatalog } from "./skyfield-sky.types";
import type { GraphQLData } from "@codebase/interface";

const RADIANS = Math.PI / 180;

const STARS: readonly StarRow[] = [
  [2, 80, 1, 1.23, 11, "Bright"],
  [14, 10, 3, -0.2, 22, null],
  [3, 20, 6, 0.55, 33, null],
];

/** A border that changes both coordinates and crosses 0h, then runs south. */
const BORDER: readonly SkyPoint[] = [
  [23, 10],
  [1, 14],
  [1, -20],
];

const CATALOG: SkyfieldCatalog = {
  boundaries: [
    {
      first: { name: "Aries", zodiac: true },
      firstConstellationId: "Ari",
      points: BORDER,
      second: { name: "Cetus", zodiac: false },
      secondConstellationId: "Cet",
      sequence: 4,
    },
  ],
  constellations: [
    ["Ari", "Aries", true],
    ["UMa", "Ursa Major", false],
  ].map(([designation, name, isZodiac]) => ({
    brightestMagnitude: undefined,
    designation: String(designation),
    edgeCount: 1,
    faintestMagnitude: undefined,
    isZodiac: Boolean(isZodiac),
    name: String(name),
    starCount: 2,
    stars: [],
  })),
  namedStars: [],
  segments: [
    {
      designation: "Ari",
      from: [2, 80],
      name: "Aries",
      to: [14, 10],
      zodiac: true,
    },
    {
      designation: "UMa",
      from: [14, 10],
      name: "Ursa Major",
      to: [3, 20],
      zodiac: false,
    },
  ],
  stars: STARS,
};

const REQUEST: SkyfieldSkyRequest = {
  aspects: [],
  constellations: ["zodiac"],
  ecliptic: true,
  faintestMagnitude: 5,
  localSiderealDegrees: 12.5,
  periodSeconds: 900,
  showStars: true,
  signPie: false,
  signs: ["all"],
  signSubdivisions: { decans: true, halves: true },
  wheel: {
    activeSeason: "summer",
    eighths: true,
    helios: true,
    hexadecans: true,
    intervals: true,
    quarters: true,
  },
};

/** Every sampled curve of a sky. */
function curvesOf(
  sky: GraphQLData<SkyfieldSkyEntity>,
): (readonly (readonly number[])[])[] {
  return [
    sky.ecliptic,
    sky.activeSeasonArc?.points ?? [],
    ...sky.hexadecans,
    ...sky.signSubdivisions,
    ...[
      ...sky.constellationBoundaries,
      ...sky.constellationSegments,
      ...sky.signBoundaries,
      ...sky.wheelDivisions,
    ].map(({ points }) => points),
  ];
}

/** Degrees between two sky points, measured on the sphere. */
function separation(a: SkyPoint, b: SkyPoint): number {
  const [aLongitude, aLatitude] = [a[0] * 15 * RADIANS, a[1] * RADIANS];
  const [bLongitude, bLatitude] = [b[0] * 15 * RADIANS, b[1] * RADIANS];
  const haversine =
    Math.sin((bLatitude - aLatitude) / 2) ** 2 +
    Math.cos(aLatitude) *
      Math.cos(bLatitude) *
      Math.sin((bLongitude - aLongitude) / 2) ** 2;

  return (2 * Math.asin(Math.sqrt(haversine))) / RADIANS;
}

/** A served pair as a sky point. */
function toPoint([hours = 0, degrees = 0]: readonly number[]): SkyPoint {
  return [hours, degrees];
}

/** The largest gap between adjacent points of a curve. */
function widestGap(curve: readonly (readonly number[])[]): number {
  const points = curve.map((pair) => toPoint(pair));

  return Math.max(
    ...points
      .slice(1)
      .map((point, index) => separation(points[index] ?? point, point)),
  );
}

const providers = [
  SkyfieldAlmanacService,
  SkyfieldBoundariesService,
  SkyfieldColorsService,
  SkyfieldEclipticService,
  SkyfieldInputService,
  SkyfieldLinesService,
  SkyfieldProjectionService,
];

describe(SkyfieldSkyService, () => {
  let service: SkyfieldSkyService;
  let colors: SkyfieldColorsService;
  let prepared: SkyfieldSkyCatalog;
  let sky: GraphQLData<SkyfieldSkyEntity>;

  beforeAll(async () => {
    const built = await buildTestingModule(SkyfieldSkyService, { providers });

    service = built.instance;
    colors = built.module.get(SkyfieldColorsService);
    prepared = service.prepare(CATALOG);
    sky = service.build(prepared, REQUEST);
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SkyfieldSkyService, {
      providers,
    });

    expect(instance).toBeInstanceOf(SkyfieldSkyService);
  });

  it("keeps the ecliptic within the obliquity and closed", () => {
    const declinations = sky.ecliptic.map((pair) => toPoint(pair)[1]);

    // A whole turn, less than a degree a step.
    expect(declinations.length).toBeGreaterThan(360);
    expect(
      Math.max(...declinations.map((degrees) => Math.abs(degrees))),
    ).toBeLessThanOrEqual(OBLIQUITY_DEGREES + 0.001);
    expect(sky.ecliptic.at(-1)).toStrictEqual(sky.ecliptic[0]);
  });

  it("samples every curve, pie meridians too, no more than a degree apart", () => {
    const pie = service.build(prepared, { ...REQUEST, signPie: true });
    const curves = [...curvesOf(sky), ...curvesOf(pie)];

    expect(curves.length).toBeGreaterThan(60);
    expect(
      Math.min(...curves.map((curve) => curve.length)),
    ).toBeGreaterThanOrEqual(2);
    expect(
      Math.max(...curves.map((curve) => widestGap(curve))),
    ).toBeLessThanOrEqual(1);
  });

  it("starts and ends each segment on its stars", () => {
    const [segment] = sky.constellationSegments;

    expect(segment?.points[0]).toStrictEqual([2, 80]);
    expect(segment?.points.at(-1)).toStrictEqual([14, 10]);
    expect(widestGap(segment?.points ?? [])).toBeLessThanOrEqual(1);
  });

  it("steps a border along right ascension and declination, short across 0h", () => {
    const [border] = sky.constellationBoundaries;
    const points = (border?.points ?? []).map((pair) => toPoint(pair));
    const west = points.filter(([hours]) => hours !== 1);
    const south = points.filter(([hours]) => hours === 1);

    expect(border).toMatchObject({
      firstConstellationId: "Ari",
      secondConstellationId: "Cet",
      sequence: 4,
    });
    // Both legs are some thirty degrees long, at under a degree a step.
    expect(west.length).toBeGreaterThan(30);
    expect(south.length).toBeGreaterThan(30);

    for (const [hours, degrees] of west) {
      expect(hours >= 23 || hours < 1).toBe(true);
      // Along RA/declination: the first leg stays on its straight line in both.
      expect(degrees).toBeCloseTo(10 + (((hours + 1) % 24) * 4) / 2, 3);
    }

    for (const [, degrees] of south) {
      expect(degrees).toBeGreaterThanOrEqual(-20);
      expect(degrees).toBeLessThanOrEqual(14);
    }
  });

  it("rounds hours to five decimals and degrees to four", () => {
    for (const [hours, degrees] of curvesOf(sky)
      .flat()
      .map((pair) => toPoint(pair))) {
      expect(hours).toBe(Number(hours.toFixed(5)));
      expect(degrees).toBe(Number(degrees.toFixed(4)));
      expect(hours).toBeLessThan(24);
    }
  });

  it("colors each star as the SVG does and drops the faint ones", () => {
    expect(sky.stars).toStrictEqual(
      STARS.slice(0, 2).map(
        ([
          rightAscensionHours,
          declinationDegrees,
          magnitude,
          colorIndex,
          hipparcosNumber,
          name,
        ]) => ({
          color: colors.colorFromIndex(colors.colorBucketOf(colorIndex) / 10),
          colorIndex,
          declinationDegrees,
          hipparcosNumber,
          magnitude,
          name,
          rightAscensionHours,
        }),
      ),
    );
    expect(
      service.build(prepared, { ...REQUEST, showStars: false }).stars,
    ).toStrictEqual([]);
  });

  it("names a segment by its constellation when it has no designation", () => {
    const { segments } = service.prepare({
      ...CATALOG,
      segments: CATALOG.segments.map(({ from, name, to, zodiac }) => ({
        from,
        name,
        to,
        zodiac,
      })),
    });

    expect(segments.map(({ designation }) => designation)).toStrictEqual([
      "Aries",
      "Ursa Major",
    ]);
  });

  it("lists the selected constellations and only their segments", () => {
    const named = service.build(prepared, {
      ...REQUEST,
      constellations: ["ursa_major"],
    });

    expect(sky.selectedConstellations).toStrictEqual(["Ari"]);
    expect(named.selectedConstellations).toStrictEqual(["UMa"]);
    expect(
      named.constellationSegments.map(({ designation }) => designation),
    ).toStrictEqual(["UMa"]);
    expect(named.constellationBoundaries).toStrictEqual(
      sky.constellationBoundaries,
    );
  });

  it("places the signs, the wheel and its markers", () => {
    expect(sky.signBoundaries.map(({ sign }) => sign)).toHaveLength(12);
    expect(sky.signLabels).toHaveLength(24);
    expect(sky.signLabels[0]).toMatchObject({ edge: "start", sign: "aries" });
    expect(sky.wheelDivisions).toHaveLength(8);
    expect(sky.wheelDivisions[0]).toMatchObject({
      color: "#4ade80",
      kind: "quarter",
      name: "Vernal Equinox",
      slug: "spring",
    });
    expect(sky.seasonLabels.filter(({ isActive }) => isActive)).toMatchObject([
      { name: "Summer", slug: "summer" },
    ]);
    expect(sky.activeSeasonArc).toMatchObject({
      color: "#fbbf24",
      slug: "summer",
    });
    // A quarter turn, less than a degree a step.
    expect(sky.activeSeasonArc?.points.length).toBeGreaterThan(90);
    expect(sky.hexadecans).toHaveLength(8);
    expect(sky.solarApsides.map(({ slug }) => slug)).toStrictEqual([
      "perihelion",
      "aphelion",
    ]);
    expect(sky.siderealPeriodSeconds).toBe(900);
    expect(sky.localSiderealDegrees).toBe(12.5);
  });

  it("leaves out what the query did not ask for", () => {
    const bare = service.build(prepared, {
      ...REQUEST,
      ecliptic: false,
      signs: [],
      signSubdivisions: { decans: false, halves: false },
      wheel: {
        eighths: false,
        helios: false,
        hexadecans: false,
        quarters: false,
      },
    });

    expect(bare).toMatchObject({
      activeSeasonArc: undefined,
      ecliptic: [],
      hexadecans: [],
      seasonLabels: [],
      signBoundaries: [],
      signLabels: [],
      signSubdivisions: [],
      solarApsides: [],
      wheelDivisions: [],
    });
  });

  it("describes each aspect by its bodies and their separation", () => {
    const body = {
      color: "#ffffff",
      declinationDegrees: 0,
      eclipticLongitudeDegrees: 0,
      glyph: "*",
      name: "Sun",
      radius: 5,
      rightAscensionHours: 0,
      signDegrees: 0,
      signName: "Aries",
      slug: "sun",
    };
    const { aspects } = service.build(prepared, {
      ...REQUEST,
      aspects: [
        {
          actualAngleDegrees: 119.5,
          bodyA: body,
          bodyB: { ...body, slug: "moon" },
          color: "#60a5fa",
          exactAngleDegrees: 120,
          glyph: "△",
          group: "major",
          name: "Trine",
          orbDegrees: 0.5,
          slug: "trine",
        },
      ],
    });

    expect(aspects).toStrictEqual([
      {
        bodyASlug: "sun",
        bodyBSlug: "moon",
        group: "major",
        separationDegrees: 119.5,
        slug: "trine",
      },
    ]);
  });
});
