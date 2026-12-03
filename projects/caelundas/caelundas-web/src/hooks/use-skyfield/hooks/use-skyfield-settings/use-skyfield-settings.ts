import { useNavigate, useRouterState } from "@tanstack/react-router";
import { useCallback } from "react";

import { CONSTELLATIONS } from "../../skyfield.constants";
import {
  omitOldSkyKeys,
  readSkyfieldOverrides,
} from "../../use-skyfield.utilities";

import type { CalendarSearch } from "../../../use-calendar-search/calendar-search.types";
import type { UseSkyfieldSettingsResult } from "./use-skyfield-settings.types";

// 🧩 Hook

/**
 * The skyfield's settings as the link sets them, and how to change the link; controls and link never disagree.
 */
export function useSkyfieldSettings(): UseSkyfieldSettingsResult {
  // 🪝 Hooks
  const settings = useRouterState({
    select: (state: {
      location: { search: Readonly<Record<string, unknown>> };
    }) => readSkyfieldOverrides(state.location.search),
  });
  const navigate = useNavigate({ from: "/" });

  // 🏗 Setup

  // 💪 Handlers
  const change = useCallback(
    (next: Partial<CalendarSearch>): void => {
      void navigate({
        replace: true,
        search: (previous) => ({ ...omitOldSkyKeys(previous), ...next }),
      });
    },
    [navigate],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { change, constellations: CONSTELLATIONS, settings };
}
