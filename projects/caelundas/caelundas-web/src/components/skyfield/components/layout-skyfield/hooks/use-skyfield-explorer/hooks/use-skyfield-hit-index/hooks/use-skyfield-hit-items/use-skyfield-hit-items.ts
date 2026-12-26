import { useMemo } from "react";

import { useSkyfieldProjection } from "../../../../../../../skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/use-skyfield-projection";
import { STAR_PIXELS } from "../../../use-skyfield-hover/use-skyfield-hover.constants";

import type { SkyfieldConstellationDetail } from "../../../../../../../../hooks/use-skyfield/skyfield.types";
import type { SkyfieldLabelBox } from "../../../../../../../skyfield-canvas/hooks/use-skyfield-shapes/use-skyfield-shapes.types";
import type { UseSkyfieldProjectionResult } from "../../../../../../../skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/use-skyfield-projection.types";
import type {
  ScreenPoint,
  SkyfieldView,
} from "../../../../../../../skyfield-canvas/hooks/use-skyfield-view/use-skyfield-view.types";
import type {
  SkyfieldHitChord,
  SkyfieldHitItem,
  SkyfieldHitOptions,
} from "../../use-skyfield-hit-index.types";
import type { UseSkyfieldHitItemsResult } from "./use-skyfield-hit-items.types";

// 🧩 Hook

/**
 * Lists what a pointer can land on and names figures.
 */
export function useSkyfieldHitItems(): UseSkyfieldHitItemsResult {
  // 🪝 Hooks
  const { isOnCanvas } = useSkyfieldProjection();

  // 🏗 Setup

  // 💪 Handlers
  const listSkyfieldHitItems = useMemo(
    () => createHitList(isOnCanvas),
    [isOnCanvas],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    findConstellation,
    listSkyfieldHitItems,
  };
}

// 🔏 Private Functions

/** The hit list over one canvas test. */
function createHitList(
  isOnCanvas: UseSkyfieldProjectionResult["isOnCanvas"],
): UseSkyfieldHitItemsResult["listSkyfieldHitItems"] {
  return (view, labels, options) =>
    listHitItems(isOnCanvas, view, { labels, options });
}

/** The constellation a figure's key names, by designation or name. */
function findConstellation(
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

/** The aspect chords, then each eclipse's from the Sun to the Moon. */
function listChordItems({
  aspects,
  eclipses,
}: SkyfieldView): SkyfieldHitChord[] {
  const items: SkyfieldHitChord[] = [];

  for (const { end, row, separationDegrees, start } of aspects) {
    items.push({
      aspect: {
        // As the chord's badge reads.
        actualAngleDegrees: Number(separationDegrees.toFixed(1)),
        aspectGlyph: row.glyph,
        aspectName: row.name,
        aspectSlug: row.slug,
        bodyASlug: row.bodyASlug,
        bodyBSlug: row.bodyBSlug,
        compoundSlug: row.compoundSlug,
        eventId: row.eventId,
      },
      bodySlugs: row.bodySlugs,
      end,
      kind: "aspect",
      start,
    });
  }

  for (const { end, row, start } of eclipses) {
    items.push({
      aspect: {
        actualAngleDegrees: 0,
        aspectGlyph: row.glyph,
        aspectName: row.name,
        aspectSlug: row.kind,
        bodyASlug: "sun",
        bodyBSlug: "moon",
        compoundSlug: undefined,
        eventId: row.eventId,
      },
      bodySlugs: ["sun", "moon"],
      end,
      kind: "eclipse",
      start,
    });
  }

  return items;
}

/** One item a constellation, holding every run of its figure's lines. */
function listFigureItems(
  { figures }: SkyfieldView,
  { constellations, lines }: Readonly<SkyfieldHitOptions>,
): SkyfieldHitItem[] {
  if (!lines) {
    return [];
  }

  const polylines = new Map<string, (readonly ScreenPoint[])[]>();

  for (const { row, runs } of figures) {
    if (runs.length > 0) {
      const found = polylines.get(row.designation) ?? [];

      found.push(...runs);
      polylines.set(row.designation, found);
    }
  }

  const names = new Map<string, string>();
  const items: SkyfieldHitItem[] = [];

  for (const { designation, name } of constellations) {
    names.set(designation, name);
  }

  for (const [designation, found] of polylines) {
    const name = names.get(designation) ?? designation;

    items.push({
      designation,
      kind: "constellation",
      name,
      polylines: found,
    });
  }

  return items;
}

/**
 * Everything a pointer can land on, each kind in draw order: bodies, labels,
 * the stars near enough the screen, aspects, eclipses and figures.
 */
function listHitItems(
  isOnCanvas: UseSkyfieldProjectionResult["isOnCanvas"],
  view: SkyfieldView,
  {
    labels,
    options,
  }: Readonly<{
    labels: readonly SkyfieldLabelBox[];
    options: Readonly<SkyfieldHitOptions>;
  }>,
): readonly SkyfieldHitItem[] {
  const items: SkyfieldHitItem[] = [];

  for (const { point, row } of view.bodies) {
    items.push({ kind: "body", point, slug: row.slug });
  }

  items.push(...labels);

  const { points, rows } = view.stars;

  for (const [index, star] of rows.entries()) {
    const x = points[2 * index] ?? Number.NaN;
    const point = { x, y: points[2 * index + 1] ?? Number.NaN };

    if (
      !Number.isNaN(x) &&
      isOnCanvas(view.frame.viewport, point, STAR_PIXELS)
    ) {
      items.push({ kind: "star", point, star });
    }
  }

  items.push(...listChordItems(view), ...listFigureItems(view, options));

  return items;
}
