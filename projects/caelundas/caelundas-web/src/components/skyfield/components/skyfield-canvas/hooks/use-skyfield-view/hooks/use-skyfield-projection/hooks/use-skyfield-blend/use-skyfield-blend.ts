import { SKYFIELD_PROJECTION_FAMILIES } from "../../../../../../../../hooks/use-skyfield/projection-tables.constants";
import { OUTLINE_POINTS } from "../../../../skyfield-projection.constants";

import type { SkyfieldTransition } from "../../../../../../../../hooks/use-skyfield-camera/use-skyfield-camera.types";
import type {
  ScreenPoint,
  SkyfieldFrame,
  SkyPoint,
} from "../../../../use-skyfield-view.types";
import type { SkyfieldSeamCut } from "../../use-skyfield-projection.types";
import type {
  BlendedMap,
  MapLayer,
  SingleMap,
  UseSkyfieldBlendResult,
} from "./use-skyfield-blend.types";

// 🧩 Hook

/**
 * Gives the views between two, each place moving from where one map draws it to where the other does.
 */
export function useSkyfieldBlend(): UseSkyfieldBlendResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { blendFrames, blendMap };
}

// 🔏 Private Functions

/** The view part of the way through a glide, slow at both ends, turning the shorter way at the start and keeping to it. */
function blendFrames(
  transition: SkyfieldTransition | undefined,
  to: SkyfieldFrame,
): SkyfieldFrame {
  if (transition === undefined) {
    return to;
  }

  const { from: start, progress } = transition;
  const eased = progress ** 2 * (3 - 2 * progress);

  if (start.parts !== undefined || start.projection !== to.projection) {
    return mixFrames(start, to, eased);
  }

  const from =
    start.pole === to.pole ||
    SKYFIELD_PROJECTION_FAMILIES[to.projection] !== "polar"
      ? start
      : lookFromOtherPole(start, to);
  const rest = 1 - eased;
  const turn = to.rotationDegrees - from.rotationDegrees;

  // The goal moves too: the turn nearest the last never flips to the other way.
  transition.turnDegrees =
    turn - 360 * Math.round((turn - transition.turnDegrees) / 360);

  return {
    ...to,
    aimDegrees: from.aimDegrees * rest + to.aimDegrees * eased,
    centerDeclinationDegrees:
      from.centerDeclinationDegrees * rest +
      to.centerDeclinationDegrees * eased,
    origin: {
      x: from.origin.x * rest + to.origin.x * eased,
      y: from.origin.y * rest + to.origin.y * eased,
    },
    outerPolarDegrees: Math.max(from.outerPolarDegrees, to.outerPolarDegrees),
    rotationDegrees: from.rotationDegrees + transition.turnDegrees * eased,
    scale: from.scale ** rest * to.scale ** eased,
    standardParallelDegrees:
      from.standardParallelDegrees * rest + to.standardParallelDegrees * eased,
    tiltDegrees: from.tiltDegrees * rest + to.tiltDegrees * eased,
    zoom: from.zoom ** rest * to.zoom ** eased,
  };
}

/** Draws on a frame's own map, or between all those it is part of the way through. */
function blendMap(map: SingleMap): BlendedMap {
  return {
    computeMapEdge: (frame) => {
      const edge = map.computeMapEdge(frame);

      return frame.parts === undefined
        ? edge
        : { ...edge, outline: mixOutlines(map, frame.parts) };
    },
    cutAtSeam: (frame, from, to) => mixCuts(map, frame, [from, to]),
    projectCoordinates: (frame, coordinates) =>
      frame.parts === undefined
        ? map.projectCoordinates(frame, coordinates)
        : mixPlaces(projectLayers(map, frame, coordinates)),
    projectCurve: (frame, coordinates) =>
      splitRuns(map, projectLayers(map, frame, coordinates)),
  };
}

/** The same view as drawn about the other pole, so that a glide between poles starts where it was. */
function lookFromOtherPole(
  from: SkyfieldFrame,
  to: SkyfieldFrame,
): SkyfieldFrame {
  return {
    ...from,
    aimDegrees:
      from.aimDegrees + (to.aimDegrees < from.aimDegrees ? -180 : 180),
    pole: to.pole,
    rotationDegrees: from.rotationDegrees + 180,
  };
}

/** Where a line is cut if any map cuts it; the others cut it at the same part, leaving no gap. */
function mixCuts(
  map: SingleMap,
  frame: SkyfieldFrame,
  [from, to]: readonly [SkyPoint, SkyPoint],
): SkyfieldSeamCut | undefined {
  const lines = projectLayers(map, frame, Float64Array.of(...from, ...to)).map(
    (layer) => {
      const start = readPlace(layer.places, 0);
      const end = readPlace(layer.places, 2);

      return {
        cut: map.cutAtSeam(layer.frame, start, end),
        end,
        start,
        weight: layer.weight,
      };
    },
  );
  const shared = lines.find(({ cut }) => cut !== undefined)?.cut;

  if (shared === undefined) {
    return undefined;
  }

  const mixed = { enter: { x: 0, y: 0 }, leave: { x: 0, y: 0 }, part: 0 };

  for (const { cut, end, start, weight } of lines) {
    const part = cut?.part ?? shared.part;
    const whole = {
      x: start.x + (end.x - start.x) * part,
      y: start.y + (end.y - start.y) * part,
    };
    const { enter, leave } = cut ?? { enter: whole, leave: whole };

    mixed.enter.x += enter.x * weight;
    mixed.enter.y += enter.y * weight;
    mixed.leave.x += leave.x * weight;
    mixed.leave.y += leave.y * weight;
    mixed.part += part * weight;
  }

  return mixed;
}

/** A view between maps, each drawing more of the sky past its edge at that edge the less it counts. */
function mixFrames(
  from: SkyfieldFrame,
  to: SkyfieldFrame,
  eased: number,
): SkyfieldFrame {
  const rest = 1 - eased;
  const parts = [{ frame: { ...to, spillShare: rest }, weight: eased }];

  for (const { frame, weight } of from.parts ?? [{ frame: from, weight: 1 }]) {
    parts.push({
      frame: {
        ...frame,
        spillShare: Math.max(frame.spillShare ?? 0, eased),
      },
      weight: weight * rest,
    });
  }

  return {
    ...to,
    // A map that does not count yet, or any more, may have places it cannot draw.
    parts: parts.filter(({ weight }) => weight > 0),
    zoom: from.zoom ** rest * to.zoom ** eased,
  };
}

/** The line around the sky between maps, from an ellipse's to a rectangle's. */
function mixOutlines(
  { computeMapEdge }: SingleMap,
  parts: NonNullable<SkyfieldFrame["parts"]>,
): ScreenPoint[] {
  const outline: ScreenPoint[] = [];
  const edges = parts.map(({ frame, weight }) => ({
    edge: computeMapEdge(frame),
    origin: frame.origin,
    weight,
  }));

  for (let index = 0; index < OUTLINE_POINTS; index += 1) {
    const angle = (2 * Math.PI * index) / OUTLINE_POINTS;
    const across = Math.cos(angle);
    const down = Math.sin(angle);
    // Pushes a circle out to the square around it.
    const square = Math.max(Math.abs(across), Math.abs(down));
    const point = { x: 0, y: 0 };

    for (const { edge, origin, weight } of edges) {
      const reach = edge.isRectangle ? 1 / square : 1;

      point.x += (origin.x + edge.halfWidth * across * reach) * weight;
      point.y += (origin.y + edge.halfHeight * down * reach) * weight;
    }

    outline.push(point);
  }

  return outline;
}

/** Each place as far between the maps as they count; NaN where any does not draw it. */
function mixPlaces(layers: readonly MapLayer[]): Float64Array {
  const mixed = new Float64Array(layers[0]?.places.length ?? 0);

  // Plain arithmetic: this runs for every star of every frame.
  for (const { places, weight } of layers) {
    for (let index = 0; index < mixed.length; index += 1) {
      mixed[index] = Number(mixed[index]) + Number(places[index]) * weight;
    }
  }

  return mixed;
}

/** Where each map of a frame draws hour and degree pairs. */
function projectLayers(
  { projectCoordinates }: SingleMap,
  frame: SkyfieldFrame,
  coordinates: Float64Array,
): MapLayer[] {
  const layers: MapLayer[] = [];

  for (const part of frame.parts ?? [{ frame, weight: 1 }]) {
    layers.push({
      ...part,
      places: projectCoordinates(part.frame, coordinates),
    });
  }

  return layers;
}

/** The place at an index of interleaved ones. */
function readPlace(places: Float64Array, index: number): ScreenPoint {
  return { x: Number(places[index]), y: Number(places[index + 1]) };
}

/** Screen places split where the sky is not drawn and at any map's side edges; a lone point is no run. */
function splitRuns(
  { crossesSeam }: SingleMap,
  layers: readonly MapLayer[],
): ScreenPoint[][] {
  const places = mixPlaces(layers);
  const runs: ScreenPoint[][] = [];
  let run: ScreenPoint[] = [];

  for (let index = 0; index < places.length; index += 2) {
    const point = readPlace(places, index);

    if (Number.isNaN(point.x)) {
      run = [];
      continue;
    }

    const isCut = layers.some(({ frame, places: own }) =>
      crossesSeam(frame, readPlace(own, index - 2), readPlace(own, index)),
    );

    if (isCut) {
      run = [];
    }

    run.push(point);

    if (run.length === 2) {
      runs.push(run);
    }
  }

  return runs;
}
