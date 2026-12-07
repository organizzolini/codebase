import { useRouterState } from "@tanstack/react-router";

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
    }) => readSkyfieldOverrides(state.location.search).skyOpacity,
  });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { skyOpacity };
}
