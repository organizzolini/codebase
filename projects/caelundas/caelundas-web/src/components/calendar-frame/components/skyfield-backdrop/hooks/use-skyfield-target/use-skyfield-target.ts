import { useRouterState } from "@tanstack/react-router";
import { useCallback } from "react";

import { useSkyfieldParameters } from "../../../../../query-bar/hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-settings/hooks/use-skyfield-parameters/use-skyfield-parameters";
import {
  getSkyfieldCameraPose,
  publishLiveSkyfieldCamera,
} from "../use-skyfield-overrides/skyfield-store.utilities";

import {
  formatSkyfieldTarget,
  parseSkyfieldTarget,
  toPoseSearch,
} from "./skyfield-target.utilities";

import type {
  SkyfieldTarget,
  UseSkyfieldTargetResult,
} from "./use-skyfield-target.types";

// 🧩 Hook

/**
 * The link's focus target, and how to set or clear it.
 */
export function useSkyfieldTarget(): UseSkyfieldTargetResult {
  // 🪝 Hooks
  const target = useRouterState({
    select: (state: {
      location: { search: Readonly<Record<string, unknown>> };
    }) => parseSkyfieldTarget(state.location.search["skyfield.focus"]),
    structuralSharing: true,
  });
  const { change } = useSkyfieldParameters();

  // 🏗 Setup

  // 💪 Handlers
  const clear = useCallback((): void => {
    const pose = getSkyfieldCameraPose();

    change({ "skyfield.focus": undefined, ...(pose && toPoseSearch(pose)) });
  }, [change]);
  const focus = useCallback(
    (next: SkyfieldTarget): void => {
      const pose = getSkyfieldCameraPose();

      // The link will not change, so the camera is told directly.
      if (
        pose &&
        target &&
        formatSkyfieldTarget(next) === formatSkyfieldTarget(target)
      ) {
        publishLiveSkyfieldCamera(pose, "follow");
      }

      change({
        "skyfield.altBottom": undefined,
        "skyfield.focus": formatSkyfieldTarget(next),
        "skyfield.lon": undefined,
        "skyfield.vFov": undefined,
      });
    },
    [change, target],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { clear, focus, target };
}
