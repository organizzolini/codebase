import { useCallback, useEffect, useState } from "react";

import {
  getSkyfieldDetails,
  publishSkyfieldHighlight,
} from "../../../../../../hooks/use-skyfield-overrides/skyfield-store.utilities";
import { readSkyfieldHitHighlight } from "../use-skyfield-hit-index/skyfield-hit-index.utilities";
import { findConstellation } from "../use-skyfield-hit-index/skyfield-hit-items.utilities";

import type { SkyfieldTarget } from "../../../../../../hooks/use-skyfield-target/use-skyfield-target.types";
import type { SkyfieldDetailsSnapshot } from "../../../../../../hooks/use-skyfield/skyfield.types";
import type { SkyfieldHoverTarget } from "../../use-skyfield-explorer.types";
import type {
  SkyfieldHitItem,
  SkyfieldPointedHit,
} from "../use-skyfield-hit-index/use-skyfield-hit-index.types";
import type {
  SkyfieldCard,
  UseSkyfieldHoverParameters,
  UseSkyfieldHoverResult,
} from "./use-skyfield-hover.types";

// 🧩 Hook

/**
 * Tracks what the pointer is over in the drawn sky: its card, highlight and focus target.
 */
export function useSkyfieldHover(
  parameters: Readonly<UseSkyfieldHoverParameters>,
): UseSkyfieldHoverResult {
  const { constellationCards, readHit, starCards } = parameters;

  // 🪝 Hooks
  const [hovered, setHovered] = useState<SkyfieldHoverTarget>();

  // 🏗 Setup

  // 💪 Handlers
  const clearHover = useCallback((): void => {
    publishSkyfieldHighlight();
    setHovered(undefined);
  }, []);

  const readTarget = useCallback(
    (x: number, y: number): SkyfieldTarget | undefined => {
      return readHit(x, y)?.target;
    },
    [readHit],
  );

  const updateHover = useCallback(
    (x: number, y: number): void => {
      const hit = readHit(x, y);
      const card =
        hit &&
        readCard(hit, getSkyfieldDetails(), { constellationCards, starCards });

      publishSkyfieldHighlight(card && readSkyfieldHitHighlight(hit.item));
      setHovered(card && { ...card, x, y });
    },
    [constellationCards, readHit, starCards],
  );

  // ♻️ Lifecycle
  useEffect(() => {
    return () => {
      publishSkyfieldHighlight();
    };
  }, []);

  // 🎁 Result
  return { clearHover, hovered, readTarget, updateHover };
}

// 🔏 Private Functions

/** A plotted body's card, if the sky details it. */
function readBodyCard(
  { bodies }: Readonly<SkyfieldDetailsSnapshot>,
  slug: string,
): SkyfieldCard | undefined {
  // A loop rather than a predicate keeps the call stacks shallow.
  for (const body of bodies) {
    if (body.slug === slug) {
      return { body };
    }
  }

  return undefined;
}

/** The card for what a click would focus: none for a label or a kind switched off. */
function readCard(
  { item, origin }: Readonly<SkyfieldPointedHit>,
  details: Readonly<SkyfieldDetailsSnapshot>,
  {
    constellationCards,
    starCards,
  }: Readonly<
    Pick<UseSkyfieldHoverParameters, "constellationCards" | "starCards">
  >,
): SkyfieldCard | undefined {
  if ("box" in item) {
    return undefined;
  }

  if (item.kind === "body") {
    return readBodyCard(details, item.slug);
  }

  if (item.kind === "constellation") {
    const constellation = findConstellation(
      constellationCards ? details.constellations : [],
      item.designation,
    );

    return constellation && { constellation };
  }

  if (item.kind !== "star") {
    return { aspect: item.aspect };
  }

  return starCards ? readStarCard({ item, origin }, details) : undefined;
}

/** A star's card, placed where the star is drawn and named after its figure. */
function readStarCard(
  {
    item,
    origin,
  }: Readonly<{
    item: Extract<SkyfieldHitItem, { kind: "star" }>;
    origin: SkyfieldPointedHit["origin"];
  }>,
  details: Readonly<SkyfieldDetailsSnapshot>,
): SkyfieldCard {
  const { color: _color, name, ...star } = item.star;
  let constellationName: string | undefined;

  for (const constellation of details.constellations) {
    for (const entry of constellation.stars) {
      if (entry.hipparcosNumber === star.hipparcosNumber) {
        constellationName ??= constellation.name;
      }
    }
  }

  return {
    star: {
      ...star,
      constellationName,
      name: name ?? undefined,
      screenX: origin.left + item.point.x,
      screenY: origin.top + item.point.y,
    },
  };
}
