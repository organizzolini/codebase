import { computeSeparation } from "../../../../../../hooks/use-skyfield-canvas/hooks/use-skyfield-paint/hooks/use-skyfield-bodies/skyfield-bodies.utilities";
import {
  isOnCanvas,
  toSkyPoint,
} from "../../../../../../hooks/use-skyfield-canvas/hooks/use-skyfield-paint/hooks/use-skyfield-strokes/skyfield-lines.utilities";
import { projectSkyPoint } from "../../../../../../hooks/use-skyfield-canvas/skyfield-projection.utilities";
import { STAR_PIXELS } from "../use-skyfield-hover/use-skyfield-hover.constants";

import { SKYFIELD_HIT_SOURCES } from "./skyfield-hit-index.constants";

import type { SkyfieldScene } from "../../../../../../hooks/use-skyfield-canvas/hooks/use-skyfield-paint/use-skyfield-paint.types";
import type {
  ScreenPoint,
  SkyfieldFrame,
  SkyPoint,
} from "../../../../../../hooks/use-skyfield-canvas/skyfield-projection.types";
import type { SkyfieldConstellationDetail } from "../../../../../../hooks/use-skyfield/skyfield.types";
import type {
  SkyfieldHitChord,
  SkyfieldHitItem,
  SkyfieldHitOptions,
} from "./use-skyfield-hit-index.types";

// 🌎 Public Functions

/** The constellation a figure's key names, by designation or name. */
export function findConstellation(
  constellations: readonly SkyfieldConstellationDetail[],
  key: string,
): SkyfieldConstellationDetail | undefined {
  // A loop rather than a predicate keeps the call stacks shallow.
  for (const entry of constellations) {
    if (entry.designation === key || entry.name === key) {
      return entry;
    }
  }

  return undefined;
}

/** The aspect chords between bodies that show. */
export function listAspectItems(
  scene: SkyfieldScene,
  frame: SkyfieldFrame,
): SkyfieldHitChord[] {
  const items: SkyfieldHitChord[] = [];

  for (const aspect of scene.almanac?.aspects ?? []) {
    const { bodyASlug, bodyBSlug } = aspect;
    const first = placeBody(scene, frame, bodyASlug);
    const second = placeBody(scene, frame, bodyBSlug);

    if (first && second) {
      const degrees = computeSeparation(first.point, second.point);

      items.push({
        aspect: {
          // As the chord's badge reads.
          actualAngleDegrees: Number(degrees.toFixed(1)),
          aspectGlyph: aspect.glyph,
          aspectName: aspect.name,
          aspectSlug: aspect.slug,
          bodyASlug,
          bodyBSlug,
          compoundSlug: aspect.compoundSlug,
          eventId: aspect.eventId,
        },
        bodySlugs: aspect.bodySlugs,
        end: second.screen,
        kind: "aspect",
        start: first.screen,
      });
    }
  }

  return items;
}

/** The bodies that show, where they stand now. */
export function listBodyItems(
  { bodies }: SkyfieldScene,
  frame: SkyfieldFrame,
): SkyfieldHitItem[] {
  const items: SkyfieldHitItem[] = [];

  for (const { point: sky, slug } of bodies) {
    const point = projectSkyPoint(frame, sky);

    if (point) {
      items.push({ kind: "body", point, slug });
    }
  }

  return items;
}

/** Each eclipse's chord from the Sun to the Moon. */
export function listEclipseItems(
  scene: SkyfieldScene,
  frame: SkyfieldFrame,
): SkyfieldHitChord[] {
  const sun = placeBody(scene, frame, "sun");
  const moon = placeBody(scene, frame, "moon");

  if (!sun || !moon) {
    return [];
  }

  return (scene.almanac?.eclipses ?? []).map(
    ({ eventId, glyph, kind, name }) => ({
      aspect: {
        actualAngleDegrees: 0,
        aspectGlyph: glyph,
        aspectName: name,
        aspectSlug: kind,
        bodyASlug: "sun",
        bodyBSlug: "moon",
        compoundSlug: undefined,
        eventId,
      },
      bodySlugs: ["sun", "moon"],
      end: moon.screen,
      kind: "eclipse",
      start: sun.screen,
    }),
  );
}

/** One item a constellation, holding every run of its figure's lines. */
export function listFigureItems(
  { sky }: SkyfieldScene,
  frame: SkyfieldFrame,
  { constellations, lines }: Readonly<SkyfieldHitOptions>,
): SkyfieldHitItem[] {
  if (!lines) {
    return [];
  }

  const figures = new Map<string, ScreenPoint[][]>();

  for (const { designation, points } of sky.constellationSegments) {
    const runs = splitRuns(frame, points);

    if (runs.length > 0) {
      const polylines = figures.get(designation) ?? [];

      polylines.push(...runs);
      figures.set(designation, polylines);
    }
  }

  return [...figures].map(([designation, polylines]) => ({
    designation,
    kind: "constellation",
    name: findConstellation(constellations, designation)?.name ?? designation,
    polylines,
  }));
}

/** Everything a pointer can land on; the labels are boxed as drawn. */
export function listSkyfieldHitItems(
  scene: SkyfieldScene,
  frame: SkyfieldFrame,
  options: Readonly<SkyfieldHitOptions>,
): readonly SkyfieldHitItem[] {
  const items: SkyfieldHitItem[] = [];

  for (const list of SKYFIELD_HIT_SOURCES) {
    items.push(...list(scene, frame, options));
  }

  return items;
}

/** The stars near enough the screen to be pointed at. */
export function listStarItems(
  { sky }: SkyfieldScene,
  frame: SkyfieldFrame,
): SkyfieldHitItem[] {
  const items: SkyfieldHitItem[] = [];

  for (const star of sky.stars) {
    const point = projectSkyPoint(
      frame,
      toSkyPoint([star.rightAscensionHours, star.declinationDegrees]),
    );

    if (point && isOnCanvas(frame.viewport, point, STAR_PIXELS)) {
      items.push({ kind: "star", point, star });
    }
  }

  return items;
}

// 🔏 Private Functions

/** A body in the scene that shows, on the sky and on the screen. */
function placeBody(
  { bodies }: SkyfieldScene,
  frame: SkyfieldFrame,
  slug: string,
): undefined | { point: SkyPoint; screen: ScreenPoint } {
  const point = bodies.find((body) => body.slug === slug)?.point;
  const screen = point && projectSkyPoint(frame, point);

  return point && screen && { point, screen };
}

/** A curve's runs on screen, split where it leaves the sky. */
function splitRuns(
  frame: SkyfieldFrame,
  points: readonly (readonly number[])[],
): ScreenPoint[][] {
  const runs: ScreenPoint[][] = [];
  let run: ScreenPoint[] = [];

  for (const pair of points) {
    const point = projectSkyPoint(frame, toSkyPoint(pair));

    if (point) {
      run.push(point);
    } else {
      runs.push(run);
      run = [];
    }
  }

  runs.push(run);

  // A lone point draws nothing.
  return runs.filter((entry) => entry.length > 1);
}
