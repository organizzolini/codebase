import type { useSkyfieldTarget } from "../../../../../../hooks/use-skyfield-target/use-skyfield-target";
import type { SkyfieldProjectionName } from "../../../../../../hooks/use-skyfield/skyfield.types";
import type { SkyfieldViewPosition } from "../../use-skyfield-explorer.types";
import type { useSkyfieldHover } from "../use-skyfield-hover/use-skyfield-hover";
import type { UseSkyfieldPendingWriteResult } from "../use-skyfield-pending-write/use-skyfield-pending-write.types";
import type { PointerEvent } from "react";

// 🏷️ Types

/**
 * What the surface's gestures act on.
 */
export interface SkyfieldGestureParameters {
  /**
   * The pointer's hover inspection.
   */
  hover: ReturnType<typeof useSkyfieldHover>;
  /**
   * The gesture in progress.
   */
  pendingWrite: UseSkyfieldPendingWriteResult;
  /**
   * The link's view position.
   */
  settings: Readonly<SkyfieldViewPosition> &
    Readonly<{ projection: SkyfieldProjectionName }>;
  /**
   * The surface gestured on.
   */
  surfaceReference: { current: HTMLDivElement | null };
  /**
   * The link's focus target.
   */
  targeting: ReturnType<typeof useSkyfieldTarget>;
}

/**
 * What useSkyfieldSurfaceGestures returns.
 */
export interface UseSkyfieldSurfaceGesturesResult {
  /**
   * Whether a pointer is dragging.
   */
  dragging: boolean;
  /**
   * The surface's pointer handlers.
   */
  handlers: {
    cancelDrag: (event: PointerEvent<HTMLDivElement>) => void;
    endDrag: (event: PointerEvent<HTMLDivElement>) => void;
    onPointerDown: (event: PointerEvent<HTMLDivElement>) => void;
    onPointerMove: (event: PointerEvent<HTMLDivElement>) => void;
  };
}
