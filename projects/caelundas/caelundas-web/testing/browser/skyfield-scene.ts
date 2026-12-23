import { paintSkyfieldCanvas } from "../../src/components/calendar-frame/components/skyfield-backdrop/components/skyfield-canvas/hooks/use-skyfield-paint/skyfield-paint.utilities";
import { projectSkyfield } from "../../src/components/calendar-frame/components/skyfield-backdrop/components/skyfield-canvas/hooks/use-skyfield-view/skyfield-view.utilities";

import { installRecordingContext } from "./recording-context";

import type { SkyfieldShape } from "../../src/components/calendar-frame/components/skyfield-backdrop/components/skyfield-canvas/hooks/use-skyfield-shapes/use-skyfield-shapes.types";
import type {
  SkyfieldFrame,
  SkyfieldView,
} from "../../src/components/calendar-frame/components/skyfield-backdrop/components/skyfield-canvas/hooks/use-skyfield-view/use-skyfield-view.types";
import type {
  SkyfieldScene,
  SkyfieldStyle,
} from "../../src/components/calendar-frame/components/skyfield-backdrop/components/skyfield-canvas/skyfield-canvas.types";
import type { SkyfieldSkyFieldsFragment } from "../../src/graphql/generated/operations";
import type { RecordingContext } from "./recording-context";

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

/** A scene projected onto a frame. */
export function createSkyfieldView(
  scene: SkyfieldScene = createSkyfieldScene(),
  frame: SkyfieldFrame = createSkyfieldFrame(),
): SkyfieldView {
  return projectSkyfield(scene, frame);
}

/** Paints shapes on an 800x600 canvas, answering what was drawn. */
export function paintShapes(
  shapes: readonly SkyfieldShape[],
): RecordingContext {
  const recording = installRecordingContext();

  paintSkyfieldCanvas(document.createElement("canvas"), shapes, {
    height: 600,
    width: 800,
  });

  return recording;
}
