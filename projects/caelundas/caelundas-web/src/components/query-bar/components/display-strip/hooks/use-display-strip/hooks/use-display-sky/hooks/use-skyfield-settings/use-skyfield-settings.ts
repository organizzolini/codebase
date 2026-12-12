import { useRouterState } from "@tanstack/react-router";

import { useSkyfieldOverrides } from "../../../../../../../../../skyfield-backdrop/components/skyfield-backdrop-mount/hooks/use-skyfield-overrides/use-skyfield-overrides";
import { CONSTELLATIONS } from "../../../../../../../../../skyfield-backdrop/components/skyfield-backdrop-mount/hooks/use-skyfield/skyfield.constants";
import { useSkyfieldParameters } from "../use-skyfield-parameters/use-skyfield-parameters";

import type { UseSkyfieldSettingsResult } from "./use-skyfield-settings.types";

// 🧩 Hook

/**
 * The skyfield's settings as the link sets them, and how to change the link; controls and link never disagree.
 */
export function useSkyfieldSettings(): UseSkyfieldSettingsResult {
  // 🪝 Hooks
  const { readSkyfieldOverrides } = useSkyfieldOverrides();
  const settings = useRouterState({
    select: (state: {
      location: { search: Readonly<Record<string, unknown>> };
    }) => readSkyfieldOverrides(state.location.search),
  });
  const { change } = useSkyfieldParameters();

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { change, constellations: CONSTELLATIONS, settings };
}
