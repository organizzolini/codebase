import { useHydrated, useRouterState } from "@tanstack/react-router";

import { DEFAULT_OPTIONS } from "../use-skyfield/skyfield.constants";
import { useSkyfieldOverrides } from "../use-skyfield-overrides/use-skyfield-overrides";

import type { UseSkyfieldOpacityResult } from "./use-skyfield-opacity.types";

// 🧩 Hook

/** The link's skyfield opacity, defaulted when absent; reads only that key, so other sky changes skip a render. */
export function useSkyfieldOpacity(): UseSkyfieldOpacityResult {
  // 🪝 Hooks
  const { readSkyfieldOverrides } = useSkyfieldOverrides();
  // The build's shell page is drawn with no link to read, and React keeps its
  // style while hydrating, so the link's opacity waits until then.
  const isHydrated = useHydrated();
  const linkOpacity = useRouterState({
    select: (state: {
      location: { search: Readonly<Record<string, unknown>> };
    }) => {
      const { search } = state.location;

      // In the dedicated Skyfield layout with no calendar overlays, always show full opacity while preserving the link's backdrop opacity.
      if (search["layout"] === "skyfield") {
        return 1;
      }

      return readSkyfieldOverrides(search).skyOpacity;
    },
  });

  // 🏗 Setup
  const skyOpacity = isHydrated ? linkOpacity : DEFAULT_OPTIONS.skyOpacity;

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { skyOpacity };
}
