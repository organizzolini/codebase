import { normalizeSlug } from "../../../../../../../../hooks/use-skyfield-overrides/skyfield-geometry.utilities";
import { parseSkyfieldTarget } from "../../../../../../../../hooks/use-skyfield-target/skyfield-target.utilities";
import {
  BRIGHT_MAGNITUDE,
  DRAWN_OVER_PIXELS,
  FAINT_STAR_PIXELS,
  LABEL_PIXELS,
  STAR_PIXELS,
} from "../../../use-skyfield-hover/use-skyfield-hover.constants";
import {
  SKYFIELD_HIT_RANKS,
  SKYFIELD_HIT_REACHES,
} from "../../skyfield-hit-index.constants";

import type { SkyfieldTarget } from "../../../../../../../../hooks/use-skyfield-target/use-skyfield-target.types";
import type { ScreenPoint } from "../../../../../../../skyfield-canvas/hooks/use-skyfield-view/use-skyfield-view.types";
import type { SkyfieldCandidate } from "../../../use-skyfield-hover/use-skyfield-hover.types";
import type {
  RankedCandidate,
  SkyfieldHitIndex,
  SkyfieldHitItem,
} from "../../use-skyfield-hit-index.types";
import type { UseSkyfieldHitSearchResult } from "./use-skyfield-hit-search.types";

// 🧩 Hook

/**
 * Indexes the things on screen and finds what a point lands on.
 */
export function useSkyfieldHitSearch(): UseSkyfieldHitSearchResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    buildSkyfieldHitIndex,
    findSkyfieldHit,
    pickNearest,
    readSkyfieldHitHighlight,
    readSkyfieldHitTarget,
  };
}

// 🔏 Private Functions

/** Buckets the dots by cell; boxes and lines, being few, are all read. */
function buildSkyfieldHitIndex(
  items: readonly SkyfieldHitItem[],
  cellSize: number,
): SkyfieldHitIndex {
  const cells = new Map<number, number[]>();
  const spread: number[] = [];

  for (const [order, item] of items.entries()) {
    if ("box" in item || (item.kind !== "body" && item.kind !== "star")) {
      spread.push(order);
      continue;
    }

    const key = toCellKey(
      Math.floor(item.point.x / cellSize),
      Math.floor(item.point.y / cellSize),
    );
    const cell = cells.get(key);

    if (cell) {
      cell.push(order);
    } else {
      cells.set(key, [order]);
    }
  }

  return { cells, cellSize, items, spread };
}

/** Pixels from a point to the segment between two others. */
function distanceToSegment(
  { x, y }: ScreenPoint,
  start: ScreenPoint,
  end: ScreenPoint,
): number {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const lengthSquared = dx * dx + dy * dy;
  const ratio =
    lengthSquared === 0
      ? 0
      : Math.max(
          0,
          Math.min(
            1,
            ((x - start.x) * dx + (y - start.y) * dy) / lengthSquared,
          ),
        );

  return Math.hypot(x - (start.x + ratio * dx), y - (start.y + ratio * dy));
}

/**
 * What a point lands on, within each kind's reach and no farther than the
 * radius: bodies, then labels, stars, aspects and figures.
 */
function findSkyfieldHit(
  index: SkyfieldHitIndex,
  point: ScreenPoint,
  radius: number,
): SkyfieldHitItem | undefined {
  const ranks: RankedCandidate[][] = [];

  for (const rank of Object.values(SKYFIELD_HIT_RANKS)) {
    ranks[rank] = [];
  }

  for (const order of listCandidates(index, point, radius)) {
    const item = index.items[order];

    if (item === undefined) {
      continue;
    }

    const distance = measureDistance(item, point);

    // An unreadable target is passed over for the next one.
    if (
      distance <= Math.min(radius, readReach(item)) &&
      // Not readSkyfieldHitTarget: that frame passes the call depth limit.
      parseSkyfieldTarget(formatFocus(item)) !== undefined
    ) {
      const magnitude = readMagnitude(item);

      ranks[readRank(item)]?.push({ distance, found: item, magnitude });
    }
  }

  return pickByRank(ranks);
}

/** An item's `skyfield.focus` value, unchecked. */
function formatFocus(item: SkyfieldHitItem): string {
  if ("box" in item) {
    return item.key;
  }

  if (item.kind === "body") {
    return `body:${item.slug}`;
  }

  if (item.kind === "constellation") {
    return `constellation:${normalizeSlug(item.name)}`;
  }

  // A star without a Hipparcos number is numbered 0, which names nothing.
  if (item.kind === "star") {
    return `star:${String(item.star.hipparcosNumber)}`;
  }

  const { aspectSlug, bodyASlug, bodyBSlug, compoundSlug } = item.aspect;

  if (item.kind === "eclipse") {
    return `eclipse:${aspectSlug}`;
  }

  // A pattern takes every body of its event.
  const bodies =
    compoundSlug === undefined ? [bodyASlug, bodyBSlug] : item.bodySlugs;

  return ["aspect", aspectSlug, ...bodies].join(":");
}

/** The dots in the cells within a radius, and every box and line, in order. */
function listCandidates(
  { cells, cellSize, spread }: SkyfieldHitIndex,
  { x, y }: ScreenPoint,
  radius: number,
): number[] {
  const orders = [...spread];
  const right = Math.floor((x + radius) / cellSize);
  const bottom = Math.floor((y + radius) / cellSize);

  for (
    let column = Math.floor((x - radius) / cellSize);
    column <= right;
    column += 1
  ) {
    for (
      let row = Math.floor((y - radius) / cellSize);
      row <= bottom;
      row += 1
    ) {
      orders.push(...(cells.get(toCellKey(column, row)) ?? []));
    }
  }

  return orders.toSorted((first, second) => first - second);
}

/** Screen pixels from a point to an item. */
function measureDistance(item: SkyfieldHitItem, point: ScreenPoint): number {
  if ("box" in item) {
    const { bottom, left, right, top } = item.box;

    return Math.hypot(
      Math.max(left - point.x, 0, point.x - right),
      Math.max(top - point.y, 0, point.y - bottom),
    );
  }

  if (item.kind === "body" || item.kind === "star") {
    return Math.hypot(point.x - item.point.x, point.y - item.point.y);
  }

  // A figure's runs, or a chord's one; no helper, for the call depth.
  const runs =
    item.kind === "constellation" ? item.polylines : [[item.start, item.end]];
  let best = Number.POSITIVE_INFINITY;

  for (const run of runs) {
    for (const [position, end] of run.entries()) {
      const start = run[position - 1];

      if (start) {
        best = Math.min(best, distanceToSegment(point, start, end));
      }
    }
  }

  return best;
}

/** The nearest in the lowest rank that holds any. */
function pickByRank(
  ranks: readonly RankedCandidate[][],
): SkyfieldHitItem | undefined {
  for (const candidates of ranks) {
    // The brighter of two stars that tie wins.
    const best = pickNearest(
      candidates.toSorted(
        (first, second) => second.magnitude - first.magnitude,
      ),
      DRAWN_OVER_PIXELS,
    );

    if (best !== undefined) {
      return best;
    }
  }

  return undefined;
}

/** The nearest candidate; a later one, drawn on top, wins within a tie. */
function pickNearest<Found>(
  candidates: readonly Readonly<SkyfieldCandidate<Found>>[],
  tie: number,
): Found | undefined {
  let bestDistance = Number.POSITIVE_INFINITY;
  let best: Found | undefined;

  for (const { distance, found } of candidates) {
    if (distance < bestDistance + tie) {
      bestDistance = Math.min(distance, bestDistance);
      best = found;
    }
  }

  return best;
}

/** A star's magnitude; everything else is as bright as each other. */
function readMagnitude(item: SkyfieldHitItem): number {
  return "box" in item || item.kind !== "star" ? 0 : item.star.magnitude;
}

/** Which kinds win over which, the lowest first. */
function readRank(item: SkyfieldHitItem): number {
  return SKYFIELD_HIT_RANKS["box" in item ? "label" : item.kind];
}

/** How many screen pixels away an item is still hit. */
function readReach(item: SkyfieldHitItem): number {
  if ("box" in item) {
    return LABEL_PIXELS;
  }

  if (item.kind !== "star") {
    return SKYFIELD_HIT_REACHES[item.kind];
  }

  // A named or bright star is easier to hit than the faint ones about it.
  return item.star.name || item.star.magnitude < BRIGHT_MAGNITUDE
    ? STAR_PIXELS
    : FAINT_STAR_PIXELS;
}

/** The renderer's `highlight` key for a hovered item, if it brightens. */
function readSkyfieldHitHighlight(item: SkyfieldHitItem): string | undefined {
  if (
    "box" in item ||
    (item.kind !== "aspect" && item.kind !== "constellation")
  ) {
    return undefined;
  }

  if (item.kind === "constellation") {
    return `constellation:${item.designation}`;
  }

  const { aspectSlug, bodyASlug, bodyBSlug } = item.aspect;

  return `aspect:${aspectSlug}:${bodyASlug}:${bodyBSlug}`;
}

/** The `skyfield.focus` target a click on an item names, if it names one. */
function readSkyfieldHitTarget(
  item: SkyfieldHitItem,
): SkyfieldTarget | undefined {
  return parseSkyfieldTarget(formatFocus(item));
}

/** One number for a grid cell. */
function toCellKey(column: number, row: number): number {
  return column * 65_536 + row;
}
