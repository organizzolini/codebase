import { useNavigate } from "@tanstack/react-router";
import { useCallback } from "react";

import { omitOldSkyKeys } from "./use-skyfield-params.utilities";

import type {
  SkyfieldParameters as SkyfieldParameters,
  UseSkyfieldParamsResult as UseSkyfieldParamsResult,
} from "./use-skyfield-params.types";

// 🧩 Hook

/**
 * Writes the skyfield's link changes, replacing the history entry and leaving only the new key spelling.
 */
export function useSkyfieldParams(): UseSkyfieldParamsResult {
  // 🪝 Hooks
  const navigate = useNavigate({ from: "/" });

  // 🏗 Setup

  // 💪 Handlers
  const change = useCallback(
    (next: Partial<SkyfieldParameters>): void => {
      void navigate({
        replace: true,
        search: (previous) => ({ ...omitOldSkyKeys(previous), ...next }),
      });
    },
    [navigate],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { change };
}
