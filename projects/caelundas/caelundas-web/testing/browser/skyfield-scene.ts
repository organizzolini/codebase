import type {
  SkyfieldPen,
  SkyfieldScene,
  SkyfieldStyle,
} from "../../src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-canvas/hooks/use-skyfield-paint/use-skyfield-paint.types";
import type { SkyfieldFrame } from "../../src/components/calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-canvas/skyfield-projection.types";
import type { SkyfieldSkyFieldsFragment } from "../../src/graphql/generated/operations";

// A sky small enough to work out by hand: the pole in the middle of an
// 800x600 window, where the equator is 100 pixels from it, hour 0 straight
// up and hour 6 to the right.

/** An 800x600 view from above the pole. */
export function createSkyfieldFrame(
  overrides: Partial<SkyfieldFrame> = {},
): SkyfieldFrame {
  return {
    center: { x: 400, y: 300 },
    outerPolarDegrees: 135,
    pole: { x: 400, y: 300 },
    projection: "stereographic",
    rotationDegrees: 0,
    scale: 100,
    viewport: { height: 600, width: 800 },
    zoom: 1,
    ...overrides,
  };
}

/** A pen over a context at zoom 1. */
export function createSkyfieldPen(
  context: CanvasRenderingContext2D,
  overrides: Partial<SkyfieldPen> = {},
): SkyfieldPen {
  return {
    context,
    frame: createSkyfieldFrame(),
    markScale: 1,
    strokeScale: 1,
    ...overrides,
  };
}

/** An empty sky, with whatever a test puts in it. */
export function createSkyfieldScene(
  sky: Partial<SkyfieldSkyFieldsFragment> = {},
  overrides: Partial<SkyfieldScene> = {},
): SkyfieldScene {
  return {
    almanac: undefined,
    bodies: [],
    highlight: undefined,
    sky: {
      activeSeasonArc: null,
      constellationBoundaries: [],
      constellationSegments: [],
      ecliptic: [],
      hexadecans: [],
      localSiderealDegrees: 0,
      seasonLabels: [],
      selectedConstellations: [],
      siderealPeriodSeconds: 100,
      signBoundaries: [],
      signLabels: [],
      signSubdivisions: [],
      solarApsides: [],
      stars: [],
      wheelDivisions: [],
      ...sky,
    },
    symbols: "emojis",
    ...overrides,
  };
}

/** A white star of magnitude 4 at 0h on the equator. */
export function createSkyfieldStar(
  overrides: Partial<SkyfieldSkyFieldsFragment["stars"][number]> = {},
): SkyfieldSkyFieldsFragment["stars"][number] {
  return {
    color: "#ffffff",
    colorIndex: 0,
    declinationDegrees: 0,
    hipparcosNumber: 1,
    magnitude: 4,
    name: null,
    rightAscensionHours: 0,
    ...overrides,
  };
}

/** Every layer on, with no highlight of the interactive sky. */
export function createSkyfieldStyle(
  overrides: Partial<SkyfieldStyle> = {},
): SkyfieldStyle {
  return {
    boundaries: true,
    boundaryColor: "#000001",
    boundaryOpacity: 0.5,
    boundaryWidth: 1,
    ecliptic: true,
    eclipticColor: "#000002",
    eclipticOpacity: 0.3,
    eclipticWidth: 1,
    lineColor: "#000003",
    lineOpacity: 0.4,
    lines: true,
    lineWidth: 1,
    mapBoundary: false,
    signPie: false,
    starScale: 1,
    tuning: false,
    ...overrides,
  };
}
