import { useNavigate } from "@tanstack/react-router";
import { useCallback } from "react";

import { useSkyfieldGeometry } from "../use-skyfield-overrides/hooks/use-skyfield-geometry/use-skyfield-geometry";
import { useSkyfieldStore } from "../use-skyfield-store/use-skyfield-store";
import { useSkyfieldTargetLinks } from "../use-skyfield-target/hooks/use-skyfield-target-links/use-skyfield-target-links";

import type {
  SkyfieldParameters,
  UseSkyfieldParametersResult,
} from "./use-skyfield-parameters.types";

// 🧩 Hook

/**
 * Writes the skyfield's link changes, replacing the history entry and leaving only the new key spelling.
 */
export function useSkyfieldParameters(): UseSkyfieldParametersResult {
  // 🪝 Hooks
  const navigate = useNavigate({ from: "/" });
  const { getSkyfieldCameraPose } = useSkyfieldStore();
  const { mergeSkyfieldChange } = useSkyfieldTargetLinks();
  const { toPoseSearch } = useSkyfieldGeometry();

  // 🏗 Setup

  // 💪 Handlers
  const change = useCallback(
    (next: Partial<SkyfieldParameters>): void => {
      void navigate({
        replace: true,
        resetScroll: false,
        search: (previous) => {
          const pose = getSkyfieldCameraPose();

          return mergeSkyfieldChange({
            next,
            previous: omitOldSkyKeys(previous),
            released: pose && toPoseSearch(pose),
          });
        },
      });
    },
    [getSkyfieldCameraPose, mergeSkyfieldChange, navigate, toPoseSearch],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { change };
}

// 🔏 Private Functions

/**
 * A link without the old `sky` spelling of the skyfield keys, so a write leaves only the new.
 */
function omitOldSkyKeys(
  search: Partial<SkyfieldParameters>,
): Partial<SkyfieldParameters> {
  return Object.fromEntries(
    Object.entries(search).filter(
      ([key]) => key !== "sky" && !key.startsWith("sky."),
    ),
  );
}
