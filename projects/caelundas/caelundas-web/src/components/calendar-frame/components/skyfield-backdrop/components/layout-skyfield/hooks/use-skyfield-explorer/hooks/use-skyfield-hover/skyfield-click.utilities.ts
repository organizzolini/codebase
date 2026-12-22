import { normalizeSlug } from "../../../../../../hooks/use-skyfield-overrides/skyfield-geometry.utilities";
import {
  getSkyfieldAlmanac,
  getSkyfieldDetails,
} from "../../../../../../hooks/use-skyfield-overrides/skyfield-store.utilities";
import { parseSkyfieldTarget } from "../../../../../../hooks/use-skyfield-target/skyfield-target.utilities";
import { SKYFIELD_STAR_NAMES } from "../../../../components/skyfield-hover-card/skyfield-star-names.constants";

import {
  distanceToPolyline,
  findConstellation,
  measureMarker,
  pickNearest,
  readSpinHitContext,
} from "./skyfield-hit.utilities";
import {
  ASPECT_PIXELS,
  ASPECT_SELECTOR,
  BODY_PIXELS,
  BRIGHT_MAGNITUDE,
  CONSTELLATION_PIXELS,
  CONSTELLATION_SELECTOR,
  DRAWN_OVER_PIXELS,
  FAINT_STAR_PIXELS,
  LABEL_PIXELS,
  STAR_PIXELS,
} from "./use-skyfield-hover.constants";

import type { SkyfieldTarget } from "../../../../../../hooks/use-skyfield-target/use-skyfield-target.types";
import type {
  SkyfieldCandidate,
  SkyfieldClickHit,
  SkyfieldClickRule,
  SkyfieldSpinHit,
} from "./use-skyfield-hover.types";

// 🌎 Public Functions

/** The drawn node a click at a screen point lands on, which the hover card reads. */
export function findClickedHit(
  x: number,
  y: number,
): SkyfieldClickHit | undefined {
  const hit = readSpinHitContext(x, y);

  if (hit === undefined) {
    return undefined;
  }

  for (const rule of listClickRules()) {
    const candidates: SkyfieldCandidate<SkyfieldClickHit>[] = [];

    for (const node of hit.spinGroup.querySelectorAll<SVGElement>(
      rule.selector,
    )) {
      const distance = rule.measure(node, hit);

      if (distance <= rule.reach(node)) {
        // An unreadable target is passed over for the next one.
        const target = parseSkyfieldTarget(rule.focus(node));

        if (target !== undefined) {
          candidates.push({ distance, found: { hit, node, target } });
        }
      }
    }

    // Every rule measures in screen pixels.
    const best = pickNearest(candidates, DRAWN_OVER_PIXELS);

    if (best !== undefined) {
      return best;
    }
  }

  return undefined;
}

/** What a click at a screen point lands on: bodies, then labels, stars, aspects and figures. */
export function findClickedTarget(
  x: number,
  y: number,
): SkyfieldTarget | undefined {
  return findClickedHit(x, y)?.target;
}

// 🔏 Private Functions

/** `aspect:…` or `eclipse:…` for a line; a pattern takes every body of its event. */
function aspectFocus(node: SVGElement): string {
  const { aspect, bodyA, bodyB, compound, eclipse, eventId } = node.dataset;

  if (eclipse !== undefined) {
    return `eclipse:${eclipse}`;
  }

  const entry =
    compound === undefined
      ? undefined
      : getSkyfieldAlmanac().aspects.find((item) => item.eventId === eventId);

  return ["aspect", aspect, ...(entry?.bodySlugs ?? [bodyA, bodyB])].join(":");
}

/** `constellation:…` for a figure line, named by its details when loaded. */
function constellationFocus(node: SVGElement): string {
  const key = node.parentElement?.dataset["constellation"] ?? "";
  const found = findConstellation(getSkyfieldDetails(), key);

  return `constellation:${normalizeSlug(found?.name ?? key)}`;
}

/** `sign:…`, `division:…`, `season:…` or `apsis:…` for a label. */
function labelFocus(node: SVGElement): string {
  const { sign, solarApsis, wheel, wheelSeason } = node.dataset;

  if (sign !== undefined) {
    return `sign:${sign}`;
  }

  if (wheel !== undefined) {
    return `division:${wheel}`;
  }

  return wheelSeason === undefined
    ? `apsis:${solarApsis ?? ""}`
    : `season:${wheelSeason}`;
}

/** A click's targets in the order they win, with each one's reach in screen pixels. */
function listClickRules(): readonly SkyfieldClickRule[] {
  return [
    {
      focus: (node) => `body:${node.dataset["body"] ?? ""}`,
      measure: measureMarker,
      reach: () => BODY_PIXELS,
      selector: "[data-body]",
    },
    {
      focus: labelFocus,
      measure: measureLabel,
      reach: () => LABEL_PIXELS,
      selector:
        "[data-sign], [data-wheel], [data-wheel-season], [data-solar-apsis]",
    },
    {
      focus: starFocus,
      measure: measureStar,
      reach: starReach,
      selector: "[data-star]",
    },
    {
      focus: aspectFocus,
      measure: measureLine,
      reach: () => ASPECT_PIXELS,
      selector: ASPECT_SELECTOR,
    },
    {
      focus: constellationFocus,
      measure: measureLine,
      reach: () => CONSTELLATION_PIXELS,
      selector: CONSTELLATION_SELECTOR,
    },
  ];
}

/** Screen pixels from the pointer to a label's box; a label not laid out is nowhere. */
function measureLabel(
  node: SVGElement,
  { x, y }: Readonly<SkyfieldSpinHit>,
): number {
  const box = node.getBoundingClientRect();

  return box.width === 0 && box.height === 0
    ? Number.POSITIVE_INFINITY
    : Math.hypot(
        Math.max(box.left - x, 0, x - box.right),
        Math.max(box.top - y, 0, y - box.bottom),
      );
}

/** Screen pixels from the pointer to a polyline. */
function measureLine(
  node: SVGElement,
  { localX, localY, screenScale }: Readonly<SkyfieldSpinHit>,
): number {
  return (
    screenScale *
    distanceToPolyline(localX, localY, node.getAttribute("points") ?? "")
  );
}

/** Screen pixels from the pointer to a star. */
function measureStar(
  node: SVGElement,
  { localX, localY, screenScale }: Readonly<SkyfieldSpinHit>,
): number {
  return (
    screenScale *
    Math.hypot(
      localX - Number(node.getAttribute("cx")),
      localY - Number(node.getAttribute("cy")),
    )
  );
}

/** `star:…` by Hipparcos number; a star without one is numbered 0, which names nothing. */
function starFocus(node: SVGElement): string {
  return `star:${node.dataset["star"]?.split("|")[0] ?? ""}`;
}

/** A named or bright star is easier to click than the faint ones crowding it. */
function starReach(node: SVGElement): number {
  const [hipparcosNumber, magnitude] = (node.dataset["star"] ?? "").split("|");

  return SKYFIELD_STAR_NAMES[Number(hipparcosNumber)] !== undefined ||
    Number(magnitude) < BRIGHT_MAGNITUDE
    ? STAR_PIXELS
    : FAINT_STAR_PIXELS;
}
