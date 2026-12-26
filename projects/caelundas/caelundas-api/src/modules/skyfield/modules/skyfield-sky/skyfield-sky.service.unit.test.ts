import { beforeAll, describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { SKYFIELD_CACHE_SIZE } from "../../skyfield.constants";
import { SkyfieldBodiesService } from "../skyfield-bodies/skyfield-bodies.service";
import { SkyfieldLinesService } from "../skyfield-catalog/modules/skyfield-lines/skyfield-lines.service";
import { SkyfieldCatalogService } from "../skyfield-catalog/skyfield-catalog.service";
import { SkyfieldInputService } from "../skyfield-input/skyfield-input.service";
import { SkyfieldSiderealTimeService } from "../skyfield-sidereal-time/skyfield-sidereal-time.service";

import { SkyfieldEclipticService } from "./modules/skyfield-ecliptic/skyfield-ecliptic.service";
import { SkyfieldWheelService } from "./modules/skyfield-wheel/skyfield-wheel.service";
import { SkyfieldSkyService } from "./skyfield-sky.service";

import type { SkyPoint } from "../../skyfield.types";
import type { SkyfieldCatalog } from "../skyfield-catalog/skyfield-catalog.types";
import type { SkyfieldSkyEntity } from "./skyfield-sky.entities";
import type { GraphQLData } from "@codebase/interface";

const RADIANS = Math.PI / 180;

const TIME = new Date("2026-03-20T12:00:00Z");

/** A star of one magnitude, its number the magnitude too. */
function createStar(magnitude: number): SkyfieldCatalog["stars"][number] {
  return {
    color: "#ffffff",
    colorIndex: 0,
    declinationDegrees: 10,
    hipparcosNumber: magnitude,
    magnitude,
    name: null,
    rightAscensionHours: 2,
  };
}

const CATALOG: SkyfieldCatalog = {
  boundaries: [
    { firstConstellationId: "Ari", points: [], secondConstellationId: "Cet" },
  ],
  constellations: [
    { designation: "Ari", isZodiac: true, name: "Aries" },
    { designation: "UMa", isZodiac: false, name: "Ursa Major" },
  ].map((constellation) => ({
    ...constellation,
    edgeCount: 1,
    starCount: 0,
    stars: [],
  })),
  namedStars: [],
  segments: ["Ari", "UMa"].map((designation) => ({ designation, points: [] })),
  stars: [1, 3, 6].map((magnitude) => createStar(magnitude)),
};

const providers = [
  { provide: SkyfieldCatalogService, useValue: { catalog: CATALOG } },
  SkyfieldBodiesService,
  SkyfieldEclipticService,
  SkyfieldInputService,
  SkyfieldSiderealTimeService,
  SkyfieldWheelService,
  SkyfieldLinesService,
];

/** Every curve a query shapes. */
function curvesOf(sky: GraphQLData<SkyfieldSkyEntity>): SkyPoint[][] {
  return [
    sky.ecliptic,
    sky.activeSeasonArc?.points ?? [],
    ...sky.hexadecans,
    ...sky.signBoundaries,
    ...sky.signSubdivisions,
    ...sky.wheelDivisions.map(({ points }) => points),
  ].map((curve) => curve.map(([hours = 0, degrees = 0]) => [hours, degrees]));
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

/** The largest gap between adjacent points of a curve. */
function widestGap(curve: readonly SkyPoint[]): number {
  return Math.max(
    ...curve
      .slice(1)
      .map((point, index) => separation(curve[index] ?? point, point)),
  );
}

describe(SkyfieldSkyService, () => {
  let service: SkyfieldSkyService;

  beforeAll(async () => {
    ({ instance: service } = await buildTestingModule(SkyfieldSkyService, {
      providers,
    }));
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(SkyfieldSkyService, {
      providers,
    });

    expect(instance).toBeInstanceOf(SkyfieldSkyService);
  });

  it.each([false, true])(
    "samples every curve at most a degree apart, rounded, with pie %s",
    (signPie) => {
      const { sky } = service.findSkyfield({
        signPie,
        signs: ["all", "decans", "halves"],
        time: TIME,
        wheel: ["all", "hexadecans", "summer"],
      });
      const curves = curvesOf(sky);

      expect(curves).toHaveLength(66);
      expect(
        Math.max(...curves.map((curve) => widestGap(curve))),
      ).toBeLessThanOrEqual(1);

      for (const [hours, degrees] of curves.flat()) {
        expect(hours).toBe(Number(hours.toFixed(5)));
        expect(degrees).toBe(Number(degrees.toFixed(4)));
        expect(hours).toBeLessThan(24);
      }
    },
  );

  it("serves the segments of the constellations selected, and every border", () => {
    const zodiac = service.findSkyfield({ time: TIME }).sky;
    const named = service.findSkyfield({
      constellations: ["ursa_major"],
      time: TIME,
    }).sky;

    expect(zodiac.selectedConstellations).toStrictEqual(["Ari"]);
    expect(named.selectedConstellations).toStrictEqual(["UMa"]);
    expect(
      named.constellationSegments.map(({ designation }) => designation),
    ).toStrictEqual(["UMa"]);
    expect(named.constellationBoundaries).toBe(CATALOG.boundaries);
  });

  it("drops the stars too faint, or all of them", () => {
    const { stars } = service.findSkyfield({
      faintestMagnitude: 3,
      time: TIME,
    }).sky;

    expect(stars.map(({ magnitude }) => magnitude)).toStrictEqual([1, 3]);
    expect(
      service.findSkyfield({ showStars: false, time: TIME }).sky.stars,
    ).toStrictEqual([]);
  });

  it("places the bodies asked for", () => {
    const { bodies } = service.findSkyfield({
      bodies: ["sun", "moon"],
      time: TIME,
    });

    expect(bodies.map(({ slug }) => slug)).toStrictEqual(["sun", "moon"]);
  });

  it("refuses input it cannot answer", () => {
    expect(() => service.findSkyfield({ longitudeDegrees: 1000 })).toThrow(
      "longitudeDegrees",
    );
  });

  it("answers equal queries within a minute with one sky", () => {
    const first = service.findSkyfield({
      constellations: ["zodiac"],
      time: new Date("2026-03-20T04:30:01Z"),
    });

    expect(
      service.findSkyfield({ time: new Date("2026-03-20T04:30:59Z") }),
    ).toBe(first);
    expect(
      service.findSkyfield({ time: new Date("2026-03-20T04:31:00Z") }),
    ).not.toBe(first);
  });

  it("forgets the least recently used sky once the cache is full", () => {
    const oldest = service.findSkyfield({ longitudeDegrees: 200, time: TIME });
    const kept = service.findSkyfield({ longitudeDegrees: 201, time: TIME });

    for (let longitude = 0; longitude < SKYFIELD_CACHE_SIZE; longitude += 1) {
      service.findSkyfield({ longitudeDegrees: longitude, time: TIME });
      service.findSkyfield({ longitudeDegrees: 201, time: TIME });
    }

    expect(service.findSkyfield({ longitudeDegrees: 201, time: TIME })).toBe(
      kept,
    );
    expect(
      service.findSkyfield({ longitudeDegrees: 200, time: TIME }),
    ).not.toBe(oldest);
  });
});
