import { useMemo } from "react";

import { useSkyfieldTargetLinks } from "../../../../../../../skyfield/hooks/use-skyfield-target/hooks/use-skyfield-target-links/use-skyfield-target-links";
import { parseSkyfieldTarget } from "../../../../../../../skyfield/hooks/use-skyfield-target/skyfield-target.utilities";
import {
  EMPTY_SKYFIELD_ALMANAC,
  EMPTY_SKYFIELD_DETAILS,
} from "../../../../../../../skyfield/hooks/use-skyfield/skyfield.constants";
import { HIDDEN_DESCRIPTIONS } from "../use-skyfield-focus/use-skyfield-focus.constants";

import type { UseSkyfieldFramingResult } from "../../../../../../../skyfield/hooks/use-skyfield-target/hooks/use-skyfield-framing/use-skyfield-framing.types";
import type { SkyfieldTarget } from "../../../../../../../skyfield/hooks/use-skyfield-target/use-skyfield-target.types";
import type { SkyfieldDetailsSnapshot } from "../../../../../../../skyfield/hooks/use-skyfield/skyfield.types";
import type { UseSkyfieldHiddenRowsResult } from "./use-skyfield-hidden-rows.types";

// 🧩 Hook

/**
 * Says why the loaded sky leaves a target unseen.
 */
export function useSkyfieldHiddenRows(
  listTargetBodySlugs: UseSkyfieldFramingResult["listTargetBodySlugs"],
): UseSkyfieldHiddenRowsResult {
  // 🪝 Hooks
  const { formatSkyfieldTarget } = useSkyfieldTargetLinks();

  // 🏗 Setup

  // 💪 Handlers
  // Inline closures: a factory's own frame would pass the call depth limit.
  const { findSkyfieldHiddenReason, markHiddenSkyfieldRows } = useMemo(() => {
    const findReason: UseSkyfieldHiddenRowsResult["findSkyfieldHiddenReason"] =
      (target, { almanac, details }) => {
        // The kinds made of no bodies are always there.
        const slugs = listTargetBodySlugs(target);

        // A loop rather than a predicate keeps the call stacks shallow.
        for (const slug of almanac === EMPTY_SKYFIELD_ALMANAC ? [] : slugs) {
          if (!almanac.bodies.includes(slug)) {
            return "filter";
          }
        }

        return isMissingFromSky(target, slugs, details) ? "sky" : undefined;
      };

    return {
      findSkyfieldHiddenReason: findReason,
      markHiddenSkyfieldRows: (
        items: Parameters<
          UseSkyfieldHiddenRowsResult["markHiddenSkyfieldRows"]
        >[0],
        context: Parameters<
          UseSkyfieldHiddenRowsResult["markHiddenSkyfieldRows"]
        >[1],
      ) => {
        const { target } = context;
        const focused = target && formatSkyfieldTarget(target);
        // A queue, not recursion, to keep the call stacks shallow.
        const rows = [...items];

        for (const row of rows) {
          rows.push(...(row.children ?? []));

          const listed = parseSkyfieldTarget(row.value);
          const descriptions = listed && HIDDEN_DESCRIPTIONS[listed.kind];
          // Only the kinds with something to say are asked why.
          const reason = descriptions && findReason(listed, context);
          const description = reason && descriptions[reason];

          if (description !== undefined) {
            row.note = description;
            row.disabled = row.value !== focused;
          }
        }

        return items;
      },
    };
  }, [formatSkyfieldTarget, listTargetBodySlugs]);

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    findSkyfieldHiddenReason,
    markHiddenSkyfieldRows,
  };
}

// 🔏 Private Functions

/** Whether the committed sky leaves out what the target draws. */
function isMissingFromSky(
  target: SkyfieldTarget | undefined,
  bodySlugs: readonly string[],
  details: Readonly<SkyfieldDetailsSnapshot>,
): boolean {
  // Playback's bodies alone carry the empty sets on, until a sky is committed.
  if (details.drawnStars === EMPTY_SKYFIELD_DETAILS.drawnStars) {
    return false;
  }

  if (target?.kind === "constellation") {
    return !details.drawnConstellations.has(target.slug);
  }

  if (target?.kind === "star") {
    return !details.drawnStars.has(target.hipparcosNumber);
  }

  // Listed but not drawn: the API cannot place every body.
  const missing = new Set(bodySlugs);

  for (const { slug } of details.bodies) {
    missing.delete(slug);
  }

  return missing.size > 0;
}
