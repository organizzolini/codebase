import { useMemo } from "react";

import { groupByColor } from "./skyfield-stars.utilities";

import type { SkyfieldSkyFieldsFragment } from "../../../../../../../../../../graphql/generated/operations";
import type { UseSkyfieldStrokesResult } from "./use-skyfield-strokes.types";

// 🧩 Hook

/** Batches a new sky's stars by color before the first frame that draws them. */
export function useSkyfieldStrokes(
  stars: SkyfieldSkyFieldsFragment["stars"],
): UseSkyfieldStrokesResult {
  // 🪝 Hooks
  const batches = useMemo(() => groupByColor(stars), [stars]);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { batches };
}
