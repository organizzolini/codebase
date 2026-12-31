import { useMemo } from "react";

import { useSkyfieldProjection } from "./hooks/use-skyfield-projection/use-skyfield-projection";
import { SKY_COORDINATES } from "./skyfield-projection.constants";

import type {
  SkyfieldScene,
  SkyfieldSceneBody,
} from "../../skyfield-canvas.types";
import type {
  ScreenPoint,
  SkyfieldChord,
  SkyfieldCurve,
  SkyfieldFrame,
  SkyfieldMarked,
  SkyfieldView,
  UseSkyfieldViewProperties,
  UseSkyfieldViewResult,
  ViewPlane,
  Viewport,
  ViewProjection,
} from "./use-skyfield-view.types";

// 🧩 Hook

/**
 * Projects the sky, again only when something that moves it changes.
 */
export function useSkyfieldView(
  properties: Readonly<UseSkyfieldViewProperties>,
): UseSkyfieldViewResult {
  const { frame, scene } = properties;
  const { almanac, bodies, sky } = scene;

  // 🪝 Hooks
  const {
    computeEclipticLongitude,
    computeMapEdge,
    crossesSeam,
    cutAtSeam,
    projectCoordinates,
  } = useSkyfieldProjection();
  const view = useMemo(
    () =>
      projectSkyfield(
        {
          computeEclipticLongitude,
          computeMapEdge,
          crossesSeam,
          cutAtSeam,
          projectCoordinates,
        },
        { almanac, bodies, sky },
        frame,
      ),
    [
      almanac,
      bodies,
      computeEclipticLongitude,
      computeMapEdge,
      crossesSeam,
      cutAtSeam,
      frame,
      projectCoordinates,
      sky,
    ],
  );

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { view };
}

// 🔏 Private Functions

/** The Moon's angle east of the Sun, when both are in the sky. */
function computeMoonPhase(
  computeEclipticLongitude: ViewProjection["computeEclipticLongitude"],
  bodies: readonly SkyfieldSceneBody[],
): number | undefined {
  const sun = bodies.find((body) => body.slug === "sun");
  const moon = bodies.find((body) => body.slug === "moon");

  if (sun === undefined || moon === undefined) {
    return undefined;
  }

  const east =
    computeEclipticLongitude(moon.point) - computeEclipticLongitude(sun.point);

  return ((east % 360) + 360) % 360;
}

/** The straight line between two places, in two where a map's side edges cut it. */
function joinPlaces(
  start: ScreenPoint,
  end: ScreenPoint,
  cut: ReturnType<ViewProjection["cutAtSeam"]>,
): Pick<SkyfieldChord<unknown>, "middle" | "runs"> {
  const runs: SkyfieldChord<unknown>["runs"] =
    cut === undefined
      ? [[start, end]]
      : [
          [start, cut.leave],
          [cut.enter, end],
        ];
  const part = cut?.part ?? 1;
  // Half of the whole way falls on the longer of the two.
  const [from, to] = (part < 0.5 ? runs[1] : runs[0]) ?? [start, end];
  const along = part < 0.5 ? (0.5 - part) / (1 - part) : 0.5 / part;

  return {
    middle: {
      x: from.x + (to.x - from.x) * along,
      y: from.y + (to.y - from.y) * along,
    },
    runs,
  };
}

/** Whether the box around any segment of the runs meets the canvas. */
function meetsCanvas(
  { height, width }: Viewport,
  runs: readonly (readonly ScreenPoint[])[],
): boolean {
  for (const run of runs) {
    let previous: ScreenPoint | undefined;

    for (const point of run) {
      if (
        previous &&
        Math.max(previous.x, point.x) >= 0 &&
        Math.max(previous.y, point.y) >= 0 &&
        Math.min(previous.x, point.x) <= width &&
        Math.min(previous.y, point.y) <= height
      ) {
        return true;
      }

      previous = point;
    }
  }

  return false;
}

/**
 * The straight line of each row whose two bodies both show; a row naming
 * none, an eclipse, joins the Sun to the Moon.
 */
function projectChords<Row extends object>(
  {
    computeEclipticLongitude,
    cutAtSeam,
    frame,
  }: Readonly<
    Pick<ViewPlane, "cutAtSeam" | "frame"> &
      Pick<ViewProjection, "computeEclipticLongitude">
  >,
  bodies: readonly SkyfieldMarked<SkyfieldSceneBody>[],
  rows: readonly (Row & { bodyASlug?: string; bodyBSlug?: string })[],
): SkyfieldChord<Row>[] {
  const chords: SkyfieldChord<Row>[] = [];
  const placed = new Map<string, SkyfieldMarked<SkyfieldSceneBody>>();

  for (const body of bodies) {
    placed.set(body.row.slug, body);
  }

  for (const row of rows) {
    const first = placed.get(row.bodyASlug ?? "sun");
    const second = placed.get(row.bodyBSlug ?? "moon");

    if (first && second) {
      const apart =
        computeEclipticLongitude(first.row.point) -
        computeEclipticLongitude(second.row.point);

      chords.push({
        ...joinPlaces(
          first.point,
          second.point,
          cutAtSeam(frame, first.point, second.point),
        ),
        row,
        separationDegrees: Math.abs(
          ((((apart + 540) % 360) + 360) % 360) - 180,
        ),
      });
    }
  }

  return chords;
}

/** Each curve in runs of two points or more. */
function projectCurves<Row extends { points: readonly (readonly number[])[] }>(
  plane: Readonly<ViewPlane>,
  rows: readonly Row[],
): SkyfieldCurve<Row>[] {
  const { frame, projectCoordinates } = plane;
  const curves: SkyfieldCurve<Row>[] = [];

  for (const row of rows) {
    let coordinates = SKY_COORDINATES.get(row.points);

    if (coordinates === undefined) {
      coordinates = new Float64Array(2 * row.points.length);

      for (const [index, [hours = 0, degrees = 0]] of row.points.entries()) {
        coordinates[2 * index] = hours;
        coordinates[2 * index + 1] = degrees;
      }

      SKY_COORDINATES.set(row.points, coordinates);
    }

    const runs = splitRuns(plane, projectCoordinates(frame, coordinates));

    curves.push({ row, runs, visible: meetsCanvas(frame.viewport, runs) });
  }

  return curves;
}

/** The rows whose point of the sky, held under a name, shows. */
function projectMarks<
  Field extends "labelPoint" | "point",
  Row extends Record<Field, readonly number[]>,
>(
  { frame, projectCoordinates }: Readonly<ViewPlane>,
  rows: readonly Row[],
  field: Field,
): SkyfieldMarked<Row>[] {
  const coordinates = new Float64Array(2 * rows.length);

  for (const [index, row] of rows.entries()) {
    const [hours = 0, degrees = 0] = row[field];

    coordinates[2 * index] = hours;
    coordinates[2 * index + 1] = degrees;
  }

  const points = projectCoordinates(frame, coordinates);
  const marks: SkyfieldMarked<Row>[] = [];

  for (const [index, row] of rows.entries()) {
    const x = points[2 * index] ?? Number.NaN;

    if (!Number.isNaN(x)) {
      marks.push({ point: { x, y: points[2 * index + 1] ?? 0 }, row });
    }
  }

  return marks;
}

/** The whole sky as it falls on the screen. */
function projectSkyfield(
  projection: Readonly<ViewProjection>,
  {
    almanac,
    bodies,
    sky,
  }: Readonly<Pick<SkyfieldScene, "almanac" | "bodies" | "sky">>,
  frame: SkyfieldFrame,
): SkyfieldView {
  const { computeEclipticLongitude, crossesSeam, cutAtSeam } = projection;
  const { projectCoordinates } = projection;
  const plane = { crossesSeam, cutAtSeam, frame, projectCoordinates };
  const placed = projectMarks(plane, bodies, "point");
  const arc = sky.activeSeasonArc;

  return {
    apsides: projectMarks(plane, sky.solarApsides, "point"),
    aspects: projectChords(
      { ...plane, computeEclipticLongitude },
      placed,
      almanac?.aspects ?? [],
    ),
    bodies: placed,
    borders: projectCurves(plane, selectBorders(sky)),
    divisionLabels: projectMarks(plane, sky.wheelDivisions, "labelPoint"),
    eclipses: projectChords(
      { ...plane, computeEclipticLongitude },
      placed,
      almanac?.eclipses ?? [],
    ),
    ecliptic: projectCurves(plane, [{ points: sky.ecliptic }]),
    figures: projectCurves(plane, sky.constellationSegments),
    frame,
    hexadecans: projectCurves(plane, wrapCurves(sky.hexadecans)),
    mapEdge: projection.computeMapEdge(frame),
    moonPhaseDegrees: computeMoonPhase(computeEclipticLongitude, bodies),
    seasonArc: projectCurves(plane, arc ? [arc] : []),
    seasonLabels: projectMarks(plane, sky.seasonLabels, "point"),
    signBoundaries: projectCurves(plane, wrapCurves(sky.signBoundaries)),
    signLabels: projectMarks(plane, sky.signLabels, "point"),
    signPortionLabels: projectMarks(plane, sky.signPortionLabels, "point"),
    spokes: projectCurves(plane, sky.wheelDivisions),
    stars: {
      points: projectStars(plane, sky.stars),
      rows: sky.stars,
    },
    subdivisions: projectCurves(plane, wrapCurves(sky.signSubdivisions)),
  };
}

/** Every star's x and y; their hours and degrees are read from a sky once. */
function projectStars(
  { frame, projectCoordinates }: Readonly<ViewPlane>,
  stars: SkyfieldView["stars"]["rows"],
): Float64Array {
  let coordinates = SKY_COORDINATES.get(stars);

  if (coordinates === undefined) {
    coordinates = new Float64Array(2 * stars.length);

    for (const [index, star] of stars.entries()) {
      coordinates[2 * index] = star.rightAscensionHours;
      coordinates[2 * index + 1] = star.declinationDegrees;
    }

    SKY_COORDINATES.set(stars, coordinates);
  }

  return projectCoordinates(frame, coordinates);
}

/** The shared borders beside a selected constellation. */
function selectBorders({
  constellationBoundaries,
  selectedConstellations,
}: SkyfieldScene["sky"]): SkyfieldScene["sky"]["constellationBoundaries"] {
  const selected = new Set(selectedConstellations);

  return constellationBoundaries.filter(
    ({ firstConstellationId, secondConstellationId }) =>
      selected.has(firstConstellationId) || selected.has(secondConstellationId),
  );
}

/** Screen places split where the sky is not drawn and at the map's side edges; a lone point is no run. */
function splitRuns(
  { crossesSeam, frame }: Readonly<ViewPlane>,
  places: Float64Array,
): ScreenPoint[][] {
  const runs: ScreenPoint[][] = [];
  let run: ScreenPoint[] = [];

  for (let index = 0; index < places.length; index += 2) {
    const point = { x: Number(places[index]), y: Number(places[index + 1]) };

    if (Number.isNaN(point.x)) {
      run = [];
      continue;
    }

    const previous = run.at(-1);

    if (previous && crossesSeam(frame, previous, point)) {
      run = [];
    }

    run.push(point);

    if (run.length === 2) {
      runs.push(run);
    }
  }

  return runs;
}

/** Point lists as rows a curve can be projected from. */
function wrapCurves(
  lines: SkyfieldScene["sky"]["hexadecans"],
): { points: SkyfieldScene["sky"]["hexadecans"][number] }[] {
  const rows: { points: SkyfieldScene["sky"]["hexadecans"][number] }[] = [];

  for (const points of lines) {
    rows.push({ points });
  }

  return rows;
}
