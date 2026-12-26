import { useRouterState } from "@tanstack/react-router";
import { useCallback } from "react";

import { useSkyfieldGeometry } from "../use-skyfield-overrides/hooks/use-skyfield-geometry/use-skyfield-geometry";
import { useSkyfieldParameters } from "../use-skyfield-parameters/use-skyfield-parameters";
import { useSkyfieldStore } from "../use-skyfield-store/use-skyfield-store";

import { useSkyfieldTargetLinks } from "./hooks/use-skyfield-target-links/use-skyfield-target-links";
import { parseSkyfieldTarget } from "./skyfield-target.utilities";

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
  const { getSkyfieldCameraPose, publishLiveSkyfieldCamera } =
    useSkyfieldStore();
  const { formatSkyfieldTarget, toPoseSearch, toTargetSearch } =
    useSkyfieldTargetLinks();
  const { roundAngle, wrapLongitude } = useSkyfieldGeometry();

  // 🏗 Setup

  // 💪 Handlers
  const clear = useCallback((): void => {
    const pose = getSkyfieldCameraPose();

    change({
      "skyfield.focus": undefined,
      ...(pose && toPoseSearch({ roundAngle, wrapLongitude }, pose)),
    });
  }, [change, getSkyfieldCameraPose, roundAngle, toPoseSearch, wrapLongitude]);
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

      change(toTargetSearch(next));
    },
    [
      change,
      formatSkyfieldTarget,
      getSkyfieldCameraPose,
      publishLiveSkyfieldCamera,
      target,
      toTargetSearch,
    ],
  );

  // ♻️ Lifecycle

  // 🎁 Result
  return { clear, focus, target };
}
