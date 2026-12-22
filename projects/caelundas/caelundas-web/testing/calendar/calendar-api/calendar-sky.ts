import { eclipticToEquatorial } from "../../../src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/skyfield-geometry.utilities";
import { projectSkyfieldPoint } from "../../../src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-target/skyfield-framing.utilities";
import { FIXTURE_TAGS } from "../calendar-fixture";

import type {
  SkyfieldInput,
  SkyfieldQuery,
} from "../../../src/graphql/generated/operations";
import type { FixtureEvent, FixtureTag } from "../calendar-fixture";

/** Pixels per plane unit. */
const SCALE = 800;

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

/**
 * One of each target, marked up as the API draws them, the
 * asked bodies standing where they are at the asked time.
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
  const bodyMarkup = placed
    .map((body) => {
      const { x, y } = place(body);

      return `<g data-skyfield-upright="" data-x="${x}" data-y="${y}" data-body="${body.slug}" transform="translate(${x} ${y})"><circle r="6"/><text>${body.name}</text></g>`;
    })
    .join("");
  const lst = (100 + days * 0.9856) % 360;
  const figure = LEO.map((entry) => {
    const { x, y } = place(entry.position);

    return `${x},${y}`;
  }).join(" ");
  const stars = [SIRIUS, ...LEO]
    .map(({ data, position }) => {
      const { x, y } = place(position);

      return `<circle cx="${x}" cy="${y}" r="2" data-star="${data}"/>`;
    })
    .join("");
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${String(input.width)} ${String(input.height)}">` +
    `<g data-skyfield-camera="" data-skyfield-scale="${String(SCALE)}">` +
    `<g data-skyfield-spin="" data-skyfield-lst="${lst.toFixed(3)}">` +
    `<g data-layer="sign-boundaries">${label("data-sign", "leo", { latitude: -7, longitude: 123 })}` +
    `${label("data-sign", "leo", { latitude: -7, longitude: 147 })}</g>` +
    `<g data-layer="wheel-of-the-year">${label("data-wheel", "beltane", { latitude: 12, longitude: 45 })}${label(
      "data-wheel-season",
      "spring",
      { latitude: 28, longitude: 45 },
    )}${label("data-solar-apsis", "perihelion", { latitude: -5, longitude: 103 })}</g>` +
    `<g><g data-constellation="Leo"><polyline points="${figure}"/></g></g>` +
    `<g>${stars}</g><g data-layer="bodies">${bodyMarkup}</g></g></g></svg>`;

  return {
    bodies: placed.map((body) => ({
      color: "#ffffff",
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
        stars: LEO.map((entry) => entry.detail),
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
      svgLength: svg.length,
      topAltitudeDegrees: 90,
      verticalFieldOfViewDegrees: 90,
    },
    namedStars: [SIRIUS, ...LEO].map((entry) => entry.detail),
    svg,
  };
}

/** A label group at an ecliptic point, as the API writes each kind. */
function label(
  attribute: string,
  slug: string,
  point: Readonly<{ latitude: number; longitude: number }>,
): string {
  const obliquity = (23.44 * Math.PI) / 180;
  const longitude = (point.longitude * Math.PI) / 180;
  const latitude = (point.latitude * Math.PI) / 180;
  // The point on the ecliptic, lifted toward its pole by the latitude.
  const onEcliptic = eclipticToEquatorial(point.longitude);
  const declination =
    Math.asin(
      Math.sin(latitude) * Math.cos(obliquity) +
        Math.cos(latitude) * Math.sin(obliquity) * Math.sin(longitude),
    ) *
    (180 / Math.PI);
  const { x, y } = place({
    declination,
    hours: onEcliptic.rightAscensionHours,
  });

  return `<g data-skyfield-upright="" ${attribute}="${slug}" data-x="${x}" data-y="${y}" transform="translate(${x} ${y})"><text>${slug}</text></g>`;
}

/** A point of the sky on the plane, written as the API writes it. */
function place(point: Readonly<{ declination: number; hours: number }>): {
  x: string;
  y: string;
} {
  const { x, y } = projectSkyfieldPoint(
    {
      declinationDegrees: point.declination,
      rightAscensionHours: point.hours,
    },
    SCALE,
  );

  return { x: x.toFixed(1), y: y.toFixed(1) };
}

/** A star as `data-star` and as the constellation details list it. */
function star(
  hipparcosNumber: number,
  magnitude: number,
  position: Readonly<{ declination: number; hours: number; name: string }>,
): {
  data: string;
  detail: {
    colorIndex: number;
    declinationDegrees: number;
    hipparcosNumber: number;
    magnitude: number;
    name: string;
    rightAscensionHours: number;
  };
  position: Readonly<{ declination: number; hours: number }>;
} {
  return {
    data: `${String(hipparcosNumber)}|${magnitude.toFixed(2)}|${position.hours.toFixed(3)}|${position.declination.toFixed(2)}|0.00|${position.name}`,
    detail: {
      colorIndex: 0,
      declinationDegrees: position.declination,
      hipparcosNumber,
      magnitude,
      name: position.name,
      rightAscensionHours: position.hours,
    },
    position,
  };
}
