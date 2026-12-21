import { useRouterState } from "@tanstack/react-router";

import { parseLayoutName } from "../../../../../query-bar/components/layout-strips/components/layout-strip/hooks/use-layout-parameters/layout-names.utilities";
import { useSkyfieldOverrides } from "../use-skyfield-overrides/use-skyfield-overrides";

import type { UseSkyfieldOpacityResult } from "./use-skyfield-opacity.types";

// 🧩 Hook

/** The link's skyfield opacity, defaulted when absent; reads only that key, so other sky changes skip a render. */
export function useSkyfieldOpacity(): UseSkyfieldOpacityResult {
  // 🪝 Hooks
  const { readSkyfieldOverrides } = useSkyfieldOverrides();
  const skyOpacity = useRouterState({
    select: (state: {
      location: { search: Readonly<Record<string, unknown>> };
    }) => {
      const { search } = state.location;

      // In the dedicated Skyfield layout with no calendar overlays, always show full opacity while preserving the link's backdrop opacity.
      if (parseLayoutName(search["layout"]) === "skyfield") {
        return 1;
      }

      return readSkyfieldOverrides(search).skyOpacity;
    },
  });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { skyOpacity };
}
