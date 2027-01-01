import { SKYFIELD_PROJECTION_FAMILIES } from "../../../../../../../../hooks/use-skyfield/projection-tables.constants";
import { OUTLINE_POINTS } from "../../../../skyfield-projection.constants";

import type { SkyfieldTransition } from "../../../../../../../../hooks/use-skyfield-camera/use-skyfield-camera.types";
import type {
  ScreenPoint,
  SkyfieldFrame,
  SkyfieldFrameMap,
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

/** The view part of the way through a glide, slow at both ends. */
function blendFrames(
  transition: SkyfieldTransition | undefined,
  to: SkyfieldFrame,
): SkyfieldFrame {
  if (transition === undefined) {
    return to;
  }

  const { from, progress } = transition;
  const eased = progress ** 2 * (3 - 2 * progress);

  return from.maps === undefined && from.projection === to.projection
    ? moveView(transition, { eased, from, to })
    : joinMaps(transition, to, eased);
}

/** Draws on a frame's own map, or between all those it is part of the way through. */
function blendMap(map: SingleMap): BlendedMap {
  return {
    computeMapEdge: (frame) => {
      const edge = map.computeMapEdge(frame);

      return frame.maps === undefined
        ? edge
        : { ...edge, outline: mixOutlines(map, frame.maps) };
    },
    cutAtSeam: (frame, from, to) =>
      cutBetween(
        map,
        projectLayers(map, frame, Float64Array.of(...from, ...to)),
        0,
      ),
    projectCoordinates: (frame, coordinates) =>
      frame.maps === undefined
        ? map.projectCoordinates(frame, coordinates)
        : mixPlaces(projectLayers(map, frame, coordinates)),
    projectCurve: (frame, coordinates) =>
      splitRuns(map, projectLayers(map, frame, coordinates)),
  };
}

/** Where a line is cut if any map cuts it; the others cut it at the same part, leaving no gap. */
function cutBetween(
  map: SingleMap,
  layers: readonly MapLayer[],
  index: number,
): SkyfieldSeamCut | undefined {
  const shared = findCut(map, layers, index);

  if (shared === undefined) {
    return undefined;
  }

  const mixed = { enter: { x: 0, y: 0 }, leave: { x: 0, y: 0 }, part: 0 };

  for (const layer of layers) {
    const { enter, leave, part } =
      findCut(map, [layer], index) ?? cutWhole(layer, index, shared.part);

    mixed.enter.x += enter.x * layer.weight;
    mixed.enter.y += enter.y * layer.weight;
    mixed.leave.x += leave.x * layer.weight;
    mixed.leave.y += leave.y * layer.weight;
    mixed.part += part * layer.weight;
  }

  return mixed;
}

/** A cut with no gap, part of the way along a line. */
function cutWhole(
  { places }: MapLayer,
  index: number,
  part: number,
): SkyfieldSeamCut {
  const start = readPlace(places, index);
  const end = readPlace(places, index + 2);
  const place = {
    x: start.x + (end.x - start.x) * part,
    y: start.y + (end.y - start.y) * part,
  };

  return { enter: place, leave: place, part };
}

/** Adds a place to a run, which counts as one from its second. */
function extendRun(
  runs: ScreenPoint[][],
  run: ScreenPoint[],
  point: ScreenPoint,
): void {
  run.push(point);

  if (run.length === 2) {
    runs.push(run);
  }
}

/** The first cut a map makes in the line between a place and the next. */
function findCut(
  { cutAtSeam }: SingleMap,
  layers: readonly MapLayer[],
  index: number,
): SkyfieldSeamCut | undefined {
  // No arrays: this runs for every step of every curve of every frame.
  for (const { frame, places } of layers) {
    const cut = cutAtSeam(
      frame,
      readPlace(places, index),
      readPlace(places, index + 2),
    );

    if (cut !== undefined) {
      return cut;
    }
  }

  return undefined;
}

/** A view between maps; a goal on a map already among them moves that one, so that none is there twice. */
function joinMaps(
  transition: SkyfieldTransition,
  to: SkyfieldFrame,
  eased: number,
): SkyfieldFrame {
  const { from } = transition;
  const rest = 1 - eased;
  const maps = (from.maps ?? [{ frame: from, weight: 1 }]).map((map) =>
    weighMap(transition, map, { eased, to }),
  );

  if (!maps.some(({ frame }) => frame.projection === to.projection)) {
    maps.push({ frame: { ...to, spillShare: rest }, weight: eased });
  }

  return {
    ...to,
    // A map that does not count yet, or any more, may have places it cannot draw.
    maps: maps.filter(({ weight }) => weight > 0),
    zoom: from.zoom ** rest * to.zoom ** eased,
  };
}

/** The same view as drawn about the pole another looks from, so that a glide between poles starts where it was. */
function lookFromPole(from: SkyfieldFrame, to: SkyfieldFrame): SkyfieldFrame {
  return from.pole === to.pole ||
    SKYFIELD_PROJECTION_FAMILIES[to.projection] !== "polar"
    ? from
    : {
        ...from,
        aimDegrees:
          from.aimDegrees + (to.aimDegrees < from.aimDegrees ? -180 : 180),
        pole: to.pole,
        rotationDegrees: from.rotationDegrees + 180,
      };
}

/** The line around the sky between maps, from an ellipse's to a rectangle's. */
function mixOutlines(
  { computeMapEdge }: SingleMap,
  maps: readonly SkyfieldFrameMap[],
): ScreenPoint[] {
  const outline: ScreenPoint[] = [];
  const edges = maps.map(({ frame, weight }) => ({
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
  const [first] = layers;

  if (first !== undefined && layers.length === 1) {
    return first.places;
  }

  const mixed = new Float64Array(first?.places.length ?? 0);

  // Plain arithmetic: this runs for every star of every frame.
  for (const { places, weight } of layers) {
    for (let index = 0; index < mixed.length; index += 1) {
      mixed[index] = Number(mixed[index]) + Number(places[index]) * weight;
    }
  }

  return mixed;
}

/** A view some of the way between two of one map, turning the shorter way at the start and keeping to it. */
function moveView(
  transition: SkyfieldTransition,
  {
    eased,
    from,
    to,
  }: Readonly<{ eased: number; from: SkyfieldFrame; to: SkyfieldFrame }>,
): SkyfieldFrame {
  const start = lookFromPole(from, to);
  const rest = 1 - eased;
  const turn = to.rotationDegrees - start.rotationDegrees;

  // The goal moves too: the turn nearest the last never flips to the other way.
  transition.turnDegrees =
    turn - 360 * Math.round((turn - transition.turnDegrees) / 360);

  return {
    ...to,
    aimDegrees: start.aimDegrees * rest + to.aimDegrees * eased,
    centerDeclinationDegrees:
      start.centerDeclinationDegrees * rest +
      to.centerDeclinationDegrees * eased,
    origin: {
      x: start.origin.x * rest + to.origin.x * eased,
      y: start.origin.y * rest + to.origin.y * eased,
    },
    outerPolarDegrees:
      start.outerPolarDegrees * rest + to.outerPolarDegrees * eased,
    rotationDegrees: start.rotationDegrees + transition.turnDegrees * eased,
    scale: start.scale ** rest * to.scale ** eased,
    standardParallelDegrees:
      start.standardParallelDegrees * rest + to.standardParallelDegrees * eased,
    tiltDegrees: start.tiltDegrees * rest + to.tiltDegrees * eased,
    zoom: start.zoom ** rest * to.zoom ** eased,
  };
}

/** Where each map of a frame draws hour and degree pairs. */
function projectLayers(
  { projectCoordinates }: SingleMap,
  frame: SkyfieldFrame,
  coordinates: Float64Array,
): MapLayer[] {
  const layers: MapLayer[] = [];

  for (const layer of frame.maps ?? [{ frame, weight: 1 }]) {
    layers.push({
      ...layer,
      places: projectCoordinates(layer.frame, coordinates),
    });
  }

  return layers;
}

/** The place at an index of interleaved ones. */
function readPlace(places: Float64Array, index: number): ScreenPoint {
  return { x: Number(places[index]), y: Number(places[index + 1]) };
}

/** Screen places split where the sky is not drawn, and cut at any map's side edges; a lone point is no run. */
function splitRuns(
  map: SingleMap,
  layers: readonly MapLayer[],
): ScreenPoint[][] {
  const places = mixPlaces(layers);
  const hasSeam = layers.some(
    ({ frame }) => SKYFIELD_PROJECTION_FAMILIES[frame.projection] !== "polar",
  );
  const runs: ScreenPoint[][] = [];
  let run: ScreenPoint[] = [];

  for (let index = 0; index < places.length; index += 2) {
    const point = readPlace(places, index);

    if (Number.isNaN(point.x)) {
      run = [];
      continue;
    }

    const cut =
      hasSeam && run.length > 0
        ? cutBetween(map, layers, index - 2)
        : undefined;

    if (cut !== undefined) {
      extendRun(runs, run, cut.leave);
      run = [cut.enter];
    }

    extendRun(runs, run, point);
  }

  return runs;
}

/** A map part of the way through a glide, drawing more of the sky past its edge at that edge the less it counts. */
function weighMap(
  transition: SkyfieldTransition,
  { frame, weight }: SkyfieldFrameMap,
  { eased, to }: Readonly<{ eased: number; to: SkyfieldFrame }>,
): SkyfieldFrameMap {
  const { spillShare = 0 } = frame;
  const rest = 1 - eased;

  return frame.projection === to.projection
    ? {
        frame: {
          ...moveView(transition, { eased, from: frame, to }),
          spillShare: spillShare * rest,
        },
        weight: weight * rest + eased,
      }
    : {
        frame: { ...frame, spillShare: Math.max(spillShare, eased) },
        weight: weight * rest,
      };
}
