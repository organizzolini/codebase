import { useRouterState } from "@tanstack/react-router";

import { useSkyfieldParams as useSkyfieldParameters } from "../../../../params/use-skyfield-params/use-skyfield-params";
import { CONSTELLATIONS } from "../../skyfield.constants";
import { useSkyfieldOverrides } from "../use-skyfield-overrides/use-skyfield-overrides";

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
