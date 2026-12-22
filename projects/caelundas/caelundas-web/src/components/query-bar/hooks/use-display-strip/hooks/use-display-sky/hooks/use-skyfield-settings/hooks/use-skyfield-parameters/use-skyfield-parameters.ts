import { useNavigate } from "@tanstack/react-router";
import { useCallback } from "react";

import { getSkyfieldCameraPose } from "../../../../../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-overrides/skyfield-store.utilities";
import { mergeSkyfieldChange } from "../../../../../../../../../calendar-frame/components/skyfield-backdrop/hooks/use-skyfield-target/skyfield-target.utilities";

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

  // 🏗 Setup

  // 💪 Handlers
  const change = useCallback(
    (next: Partial<SkyfieldParameters>): void => {
      void navigate({
        replace: true,
        search: (previous) =>
          mergeSkyfieldChange(
            omitOldSkyKeys(previous),
            next,
            getSkyfieldCameraPose(),
          ),
      });
    },
    [navigate],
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
