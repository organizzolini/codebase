import { useCallback, useEffect, useState } from "react";

import { useSkyfieldStore } from "../../../../../../hooks/use-skyfield-store/use-skyfield-store";
import { useSkyfieldHitItems } from "../use-skyfield-hit-index/hooks/use-skyfield-hit-items/use-skyfield-hit-items";
import { useSkyfieldHitSearch } from "../use-skyfield-hit-index/hooks/use-skyfield-hit-search/use-skyfield-hit-search";

import type { SkyfieldTarget } from "../../../../../../hooks/use-skyfield-target/use-skyfield-target.types";
import type { SkyfieldDetailsSnapshot } from "../../../../../../hooks/use-skyfield/skyfield.types";
import type { SkyfieldHoverTarget } from "../../use-skyfield-explorer.types";
import type { UseSkyfieldHitItemsResult } from "../use-skyfield-hit-index/hooks/use-skyfield-hit-items/use-skyfield-hit-items.types";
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
  const { getSkyfieldDetails, publishSkyfieldHighlight } = useSkyfieldStore();
  const { findConstellation } = useSkyfieldHitItems();
  const { readSkyfieldHitHighlight } = useSkyfieldHitSearch();
  const [hovered, setHovered] = useState<SkyfieldHoverTarget>();

  // 🏗 Setup

  // 💪 Handlers
  const clearHover = useCallback((): void => {
    publishSkyfieldHighlight();
    setHovered(undefined);
  }, [publishSkyfieldHighlight]);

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
        readCard(hit, getSkyfieldDetails(), {
          constellationCards,
          findConstellation,
          starCards,
        });

      publishSkyfieldHighlight(card && readSkyfieldHitHighlight(hit.item));
      setHovered(card && { ...card, x, y });
    },
    [
      constellationCards,
      findConstellation,
      getSkyfieldDetails,
      publishSkyfieldHighlight,
      readHit,
      readSkyfieldHitHighlight,
      starCards,
    ],
  );

  // ♻️ Lifecycle
  useEffect(() => {
    return () => {
      publishSkyfieldHighlight();
    };
  }, [publishSkyfieldHighlight]);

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
    findConstellation,
    starCards,
  }: Readonly<
    Pick<UseSkyfieldHitItemsResult, "findConstellation"> &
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
