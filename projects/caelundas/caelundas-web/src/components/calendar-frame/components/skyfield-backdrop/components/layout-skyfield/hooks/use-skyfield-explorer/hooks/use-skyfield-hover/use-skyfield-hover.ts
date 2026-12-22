import {
  useCallback,
  useEffect,
  useRef as useReference,
  useState,
  useSyncExternalStore,
} from "react";

import {
  getEmptySkyfieldDetails,
  getSkyfieldDetails,
  subscribeSkyfieldDetails,
} from "../../../../../../hooks/use-skyfield-overrides/skyfield-store.utilities";

import { findPointedHit } from "./skyfield-click.utilities";
import {
  findConstellation,
  readAspectDataset,
  readStarDataset,
} from "./skyfield-hit.utilities";

import type { SkyfieldTarget } from "../../../../../../hooks/use-skyfield-target/use-skyfield-target.types";
import type { SkyfieldDetailsSnapshot } from "../../../../../../hooks/use-skyfield/skyfield.types";
import type {
  SkyfieldHoveredAspect,
  SkyfieldHoverTarget,
} from "../../use-skyfield-explorer.types";
import type {
  SkyfieldCard,
  SkyfieldClickHit,
  UseSkyfieldHoverParameters,
  UseSkyfieldHoverResult,
} from "./use-skyfield-hover.types";

// 🧩 Hook

/**
 * Tracks hovered skyfield bodies, stars, and constellations using inverse screen-matrix hit-testing.
 */
export function useSkyfieldHover(
  parameters: Readonly<UseSkyfieldHoverParameters>,
): UseSkyfieldHoverResult {
  const { constellationCards, starCards } = parameters;

  // 🪝 Hooks
  const details = useSyncExternalStore(
    subscribeSkyfieldDetails,
    getSkyfieldDetails,
    getEmptySkyfieldDetails,
  );
  const [hovered, setHovered] = useState<SkyfieldHoverTarget>();
  const highlightedKey = useReference<null | string>(null);
  const highlightedAspect = useReference<null | string>(null);

  // 🏗 Setup

  // 💪 Handlers
  const commitHover = useCallback((found?: SkyfieldHoverTarget): void => {
    const nextConstellation =
      found?.constellation === undefined
        ? null
        : `[data-constellation="${found.constellation.designation}"]`;
    const nextAspect =
      found?.aspect === undefined ? null : aspectLineSelector(found.aspect);

    highlightSvgElement(highlightedKey.current, nextConstellation, false);
    highlightSvgElement(highlightedAspect.current, nextAspect, true);
    highlightedKey.current = nextConstellation;
    highlightedAspect.current = nextAspect;
    setHovered(found);
  }, []);

  const clearHover = useCallback((): void => {
    commitHover();
  }, [commitHover]);

  const updateHover = useCallback(
    (x: number, y: number): void => {
      const found = findPointedHit(x, y);
      const card =
        found && readCard(found, details, { constellationCards, starCards });

      commitHover(card && { ...card, x, y });
    },
    [commitHover, constellationCards, details, starCards],
  );

  // ♻️ Lifecycle
  useEffect(() => {
    return () => {
      highlightSvgElement(highlightedKey.current, null, false);
      highlightSvgElement(highlightedAspect.current, null, true);
    };
  }, []);

  // 🎁 Result
  return { clearHover, hovered, updateHover };
}

// 🔏 Private Functions

/** Formats the CSS attribute selector for a hovered aspect polyline. */
function aspectLineSelector(aspect: Readonly<SkyfieldHoveredAspect>): string {
  return `[data-layer="aspects"] polyline[data-aspect="${aspect.aspectSlug}"][data-body-a="${aspect.bodyASlug}"][data-body-b="${aspect.bodyBSlug}"]`;
}

/** Highlights a hovered SVG element by selector and clears any previous highlight. */
function highlightSvgElement(
  previous: null | string,
  next: null | string,
  isAspect: boolean,
): void {
  if (previous === next) {
    return;
  }

  if (previous !== null) {
    const oldNode = document.querySelector(previous);

    if (oldNode instanceof SVGElement) {
      oldNode.style.strokeOpacity = "";
      oldNode.style.strokeWidth = "";
    }
  }

  if (next !== null) {
    const nextNode = document.querySelector(next);

    if (nextNode instanceof SVGElement) {
      nextNode.style.strokeOpacity = isAspect ? "1" : "0.95";
      nextNode.style.strokeWidth = isAspect ? "2.8" : "2.2";
    }
  }
}

/**
 * The card for what a click would focus: none for a label or a kind switched off.
 */
function readCard(
  { hit, node, target }: Readonly<SkyfieldClickHit>,
  details: Readonly<SkyfieldDetailsSnapshot>,
  { constellationCards, starCards }: Readonly<UseSkyfieldHoverParameters>,
): SkyfieldCard | undefined {
  const readLine = (): SkyfieldCard | undefined => {
    const aspect = readAspectDataset(node);

    return aspect && { aspect };
  };
  // Only the kinds with a card are listed.
  const readers: Partial<
    Record<SkyfieldTarget["kind"], () => SkyfieldCard | undefined>
  > = {
    aspect: readLine,
    body: () => {
      const body = details.bodies.find(
        (entry) => entry.slug === node.dataset["body"],
      );

      return body && { body };
    },
    constellation: () => {
      const key = node.parentElement?.dataset["constellation"] ?? "";
      const constellation = constellationCards
        ? findConstellation(details, key)
        : undefined;

      return constellation && { constellation };
    },
    eclipse: readLine,
    star: () => {
      const star = starCards ? readStarDataset(node, hit, details) : undefined;

      return star && { star };
    },
  };

  return readers[target.kind]?.();
}
