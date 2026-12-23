import { eclipticToEquatorial } from "../../../src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/skyfield-geometry.utilities";
import { FIXTURE_TAGS } from "../calendar-fixture";

import type {
  SkyfieldInput,
  SkyfieldQuery,
  SkyfieldSkyFieldsFragment,
} from "../../../src/graphql/generated/operations";
import type { FixtureEvent, FixtureTag } from "../calendar-fixture";

const MILLISECONDS_PER_DAY = 86_400_000;

/** Each body on 2026-03-01, and its daily motion. */
const BODIES = [
  { declination: -7, hours: 23, motion: 0.07, name: "Sun", slug: "sun" },
  { declination: 8, hours: 11, motion: 0.8, name: "Moon", slug: "moon" },
  { declination: 2, hours: 1, motion: 0.08, name: "Venus", slug: "venus" },
  { declination: 22, hours: 8, motion: 0.25, name: "Mars", slug: "mars" },
] as const;

/** Sirius alone, and the two stars of a Leo figure. */
const SIRIUS = star(32_349, -1.46, {
  declination: -16.7,
  hours: 6.752,
  name: "Sirius",
});
const LEO = [
  star(49_669, 1.35, { declination: 11.97, hours: 10.139, name: "Regulus" }),
  star(57_632, 2.14, { declination: 14.57, hours: 11.818, name: "Denebola" }),
];

/** An aspect and an eclipse on 2026-03-04. */
export const SKY_EVENTS: readonly FixtureEvent[] = [
  {
    end: "2026-03-04T06:00:00.000Z",
    id: "event-mars-trine-venus",
    name: "Mars Trine Venus",
    note: "",
    start: "2026-03-04T06:00:00.000Z",
    tagIds: [
      "aspect_harmonic_harmonic-3_trine",
      "body_planet_mars",
      "body_planet_venus",
    ],
    timezone: "America/New_York",
  },
  {
    end: "2026-03-04T06:00:00.000Z",
    id: "event-lunar-eclipse",
    name: "Total Lunar Eclipse",
    note: "",
    start: "2026-03-04T06:00:00.000Z",
    tagIds: ["eclipse_lunar_total", "body_luminary_moon"],
    timezone: "America/New_York",
  },
];

/** The fixture's tags with the ones the sky's events carry. */
export const SKY_TAGS: readonly FixtureTag[] = [
  ...FIXTURE_TAGS,
  {
    id: "aspect_harmonic_harmonic-3_trine",
    name: "Trine",
    parentId: "aspect_simple_major",
  },
  { id: "body_luminary_moon", name: "Moon", parentId: "body" },
  { id: "eclipse", name: "Eclipse", parentId: null },
  { id: "eclipse_lunar_total", name: "Total Lunar", parentId: "eclipse" },
];

/** A sky with nothing on it, at a sidereal angle. */
export function createBareSky(
  localSiderealDegrees: number,
  drawn: Partial<SkyfieldSkyFieldsFragment> = {},
): SkyfieldSkyFieldsFragment {
  return {
    activeSeasonArc: null,
    constellationBoundaries: [],
    constellationSegments: [],
    ecliptic: [],
    hexadecans: [],
    localSiderealDegrees,
    seasonLabels: [],
    selectedConstellations: [],
    siderealPeriodSeconds: 600,
    signBoundaries: [],
    signLabels: [],
    signSubdivisions: [],
    solarApsides: [],
    stars: [],
    wheelDivisions: [],
    ...drawn,
  };
}

/**
 * One of each target, as the API answers them, the asked bodies standing
 * where they are at the asked time.
 */
export function drawTargetSky(input: SkyfieldInput): SkyfieldQuery["skyfield"] {
  const time = Date.parse(input.time ?? "2026-03-01T00:00:00.000Z");
  const days =
    (time - Date.parse("2026-03-01T00:00:00.000Z")) / MILLISECONDS_PER_DAY;
  const bodies = BODIES.filter((body) => input.bodies?.includes(body.slug));
  const placed = bodies.map((body) => ({
    ...body,
    hours: (body.hours + body.motion * days + 24) % 24,
  }));
  const color = "#ffffff";
  const sky = createBareSky((100 + days * 0.9856) % 360, {
    constellationSegments: [
      {
        designation: "Leo",
        points: LEO.map((entry) => [
          entry.rightAscensionHours,
          entry.declinationDegrees,
        ]),
      },
    ],
    seasonLabels: [
      {
        color,
        isActive: false,
        name: "Spring",
        point: label({ latitude: 28, longitude: 45 }),
        slug: "spring",
      },
    ],
    signLabels: [123, 147].map((longitude) => ({
      edge: "start",
      point: label({ latitude: -7, longitude }),
      sign: "leo",
    })),
    solarApsides: [
      {
        color,
        name: "Perihelion",
        point: label({ latitude: -5, longitude: 103 }),
        slug: "perihelion",
      },
    ],
    stars: [SIRIUS, ...LEO].map((entry) => ({ color, ...entry })),
    wheelDivisions: [
      {
        color,
        kind: "cross-quarter",
        labelPoint: label({ latitude: 12, longitude: 45 }),
        name: "Beltane",
        points: [],
        slug: "beltane",
      },
    ],
  });

  return {
    bodies: placed.map((body) => ({
      color,
      declinationDegrees: body.declination,
      eclipticLongitudeDegrees: body.hours * 15,
      glyph: "*",
      name: body.name,
      radius: 6,
      rightAscensionHours: body.hours,
      signDegrees: 0,
      signName: "Aries",
      slug: body.slug,
    })),
    constellations: [
      {
        brightestMagnitude: 1.35,
        designation: "Leo",
        edgeCount: 1,
        faintestMagnitude: 2.14,
        isZodiac: true,
        name: "Leo",
        starCount: LEO.length,
        stars: LEO,
      },
    ],
    measurements: {
      bottomAltitudeDegrees: 0,
      fieldOfViewClamped: false,
      fieldOfViewLimitDegrees: 89,
      periodSeconds: 600,
      poleDistanceAboveScreen: 0,
      realTimeMultiple: 1,
      segmentsDrawn: 1,
      starsDrawn: 3,
      starsInCatalog: 3,
      svgLength: 0,
      topAltitudeDegrees: 90,
      verticalFieldOfViewDegrees: 90,
    },
    namedStars: [SIRIUS, ...LEO],
    sky,
  };
}

/** A label's place: an ecliptic point lifted toward its pole by a latitude. */
function label({
  latitude,
  longitude,
}: Readonly<{ latitude: number; longitude: number }>): [number, number] {
  const obliquity = (23.44 * Math.PI) / 180;
  const along = (longitude * Math.PI) / 180;
  const up = (latitude * Math.PI) / 180;
  const declination =
    Math.asin(
      Math.sin(up) * Math.cos(obliquity) +
        Math.cos(up) * Math.sin(obliquity) * Math.sin(along),
    ) *
    (180 / Math.PI);

  return [eclipticToEquatorial(longitude).rightAscensionHours, declination];
}

/** A star as the sky and the constellation details list it. */
function star(
  hipparcosNumber: number,
  magnitude: number,
  position: Readonly<{ declination: number; hours: number; name: string }>,
): {
  colorIndex: number;
  declinationDegrees: number;
  hipparcosNumber: number;
  magnitude: number;
  name: string;
  rightAscensionHours: number;
} {
  return {
    colorIndex: 0,
    declinationDegrees: position.declination,
    hipparcosNumber,
    magnitude,
    name: position.name,
    rightAscensionHours: position.hours,
  };
}
