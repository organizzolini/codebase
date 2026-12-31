import { useRouterState } from "@tanstack/react-router";
import { useRef as useReference } from "react";

import { useSkyfieldOverrides } from "../../../../hooks/use-skyfield-overrides/use-skyfield-overrides";
import { useSkyfieldTarget } from "../../../../hooks/use-skyfield-target/use-skyfield-target";

import { useSkyfieldHover } from "./hooks/use-skyfield-hover/use-skyfield-hover";
import { useSkyfieldPendingWrite } from "./hooks/use-skyfield-pending-write/use-skyfield-pending-write";
import { useSkyfieldSurfaceGestures } from "./hooks/use-skyfield-surface-gestures/use-skyfield-surface-gestures";

import type { UseSkyfieldHitIndexResult } from "./hooks/use-skyfield-hit-index/use-skyfield-hit-index.types";
import type { UseSkyfieldExplorerResult } from "./use-skyfield-explorer.types";

// 🧩 Hook

/**
 * Handles pointer drag panning, wheel scrolling, pinch/wheel zooming, and hover inspection in the Skyfield layout.
 */
export function useSkyfieldExplorer(
  readHit: UseSkyfieldHitIndexResult["readHit"],
): UseSkyfieldExplorerResult {
  // 🪝 Hooks
  const targeting = useSkyfieldTarget();
  const { readSkyfieldOverrides } = useSkyfieldOverrides();
  const settings = useRouterState({
    select: (state: {
      location: { search: Readonly<Record<string, unknown>> };
    }) => readSkyfieldOverrides(state.location.search),
    structuralSharing: true,
  });
  const pendingWrite = useSkyfieldPendingWrite(
    targeting.target,
    settings.projection,
  );
  const hover = useSkyfieldHover({
    constellationCards: settings.constellationCards,
    readHit,
    starCards: settings.starCards,
  });
  const surfaceReference = useReference<HTMLDivElement | null>(null);
  const { dragging, handlers } = useSkyfieldSurfaceGestures({
    hover,
    pendingWrite,
    settings,
    surfaceReference,
    targeting,
  });

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    dragging,
    hovered: hover.hovered,
    onPointerCancel: handlers.cancelDrag,
    onPointerDown: handlers.onPointerDown,
    onPointerLeave: hover.clearHover,
    onPointerMove: handlers.onPointerMove,
    onPointerUp: handlers.endDrag,
    surfaceRef: surfaceReference,
  };
}
