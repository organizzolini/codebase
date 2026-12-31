import { renderHook } from "@testing-library/react";

import { useSkyfieldPainter } from "../../src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-paint/hooks/use-skyfield-painter/use-skyfield-painter";
import { useSkyfieldView } from "../../src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/use-skyfield-view";
import {
  DEFAULT_OBSERVER,
  DEFAULT_OPTIONS,
} from "../../src/components/skyfield/hooks/use-skyfield/skyfield.constants";

import { installRecordingContext } from "./recording-context";

import type { SkyfieldShape } from "../../src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-shapes/use-skyfield-shapes.types";
import type {
  SkyfieldFrame,
  SkyfieldView,
} from "../../src/components/skyfield/components/skyfield-canvas/hooks/use-skyfield-view/use-skyfield-view.types";
import type { SkyfieldScene } from "../../src/components/skyfield/components/skyfield-canvas/skyfield-canvas.types";
import type { SkyfieldDetailsSnapshot } from "../../src/components/skyfield/hooks/use-skyfield/skyfield.types";
import type { SkyfieldOptions } from "../../src/components/skyfield/hooks/use-skyfield/use-skyfield.types";
import type { SkyfieldSkyFieldsFragment } from "../../src/graphql/generated/operations";
import type { RecordingContext } from "./recording-context";

// A sky small enough to work out by hand: the pole in the middle of an
// 800x600 window, where the equator is 100 pixels from it, hour 0 straight
// up and hour 6 to the right.

/** A plotted body of the loaded details. */
export function createListedBody(
  slug: string,
): SkyfieldDetailsSnapshot["bodies"][number] {
  return {
    color: "#fff",
    declinationDegrees: 0,
    eclipticLongitudeDegrees: 0,
    glyph: "☉",
    name: slug,
    radius: 7,
    rightAscensionHours: 0,
    signDegrees: 4,
    signName: "Aries",
    slug,
  };
}

/** A listed constellation, with one star unless it has no figure. */
export function createListedConstellation(
  name: string,
  designation: string,
  starCount = 1,
): SkyfieldDetailsSnapshot["constellations"][number] {
  const star = {
    colorIndex: 0,
    declinationDegrees: 28,
    hipparcosNumber: 677,
    magnitude: 2,
    rightAscensionHours: 0.1,
  };

  return {
    designation,
    edgeCount: starCount,
    isZodiac: false,
    name,
    starCount,
    stars: starCount === 0 ? [] : [star],
  };
}

/** An 800x600 view from above the pole. */
export function createSkyfieldFrame(
  overrides: Partial<SkyfieldFrame> = {},
): SkyfieldFrame {
  return {
    aimDegrees: 0,
    center: { x: 400, y: 300 },
    centerDeclinationDegrees: 0,
    origin: { x: 400, y: 300 },
    outerPolarDegrees: 135,
    pole: "north",
    projection: "stereographic",
    rotationDegrees: 0,
    scale: 100,
    standardParallelDegrees: 0,
    tiltDegrees: 0,
    viewport: { height: 600, width: 800 },
    zoom: 1,
    ...overrides,
  };
}

/** Every layer on, with no highlight of the interactive sky. */
export function createSkyfieldOptions(
  overrides: Partial<SkyfieldOptions> = {},
): SkyfieldOptions {
  const { skyOpacity: _skyOpacity, ...defaults } = DEFAULT_OPTIONS;

  return {
    ...defaults,
    ...DEFAULT_OBSERVER,
    boundaries: true,
    boundaryColor: "#000001",
    boundaryOpacity: 0.5,
    boundaryWidth: 1,
    constellations: ["all"],
    eclipticColor: "#000002",
    eclipticOpacity: 0.3,
    interactive: false,
    lineColor: "#000003",
    lineOpacity: 0.4,
    lineWidth: 1,
    off: false,
    rejectedKeys: [],
    signPie: false,
    stars: true,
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
      signBoundaries: [],
      signLabels: [],
      signPortionLabels: [],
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

/** A scene projected onto a frame. */
export function createSkyfieldView(
  scene: SkyfieldScene = createSkyfieldScene(),
  frame: SkyfieldFrame = createSkyfieldFrame(),
): SkyfieldView {
  return renderHook(() => useSkyfieldView({ frame, scene })).result.current
    .view;
}

/** Paints shapes on an 800x600 canvas, answering what was drawn. */
export function paintShapes(
  shapes: readonly SkyfieldShape[],
): RecordingContext {
  const recording = installRecordingContext();

  const { paintSkyfieldCanvas } = renderHook(() => useSkyfieldPainter()).result
    .current;

  paintSkyfieldCanvas(
    document.createElement("canvas"),
    shapes,
    createSkyfieldFrame(),
  );

  return recording;
}
