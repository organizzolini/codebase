import type { UseSkyfieldGeometryResult } from "../../../../../../hooks/use-skyfield-overrides/hooks/use-skyfield-geometry/use-skyfield-geometry.types";
import type { UseSkyfieldStoreResult } from "../../../../../../hooks/use-skyfield-store/use-skyfield-store.types";
import type { SkyfieldProjectionName } from "../../../../../../hooks/use-skyfield/skyfield.types";
import type { UseSkyfieldProjectionResult } from "../../../../../skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/use-skyfield-projection.types";
import type {
  SkyfieldExplorerState,
  SkyfieldViewPosition,
  WriteSkyfieldViewPosition,
} from "../../use-skyfield-explorer.types";
import type { UseSkyfieldPendingWriteResult } from "../use-skyfield-pending-write/use-skyfield-pending-write.types";

// 🏷️ Types

/**
 * A pointer's movement in pixels.
 */
export interface PanDelta {
  /** Where the pointer is. */
  clientY: number;
  /** Pixels moved across. */
  deltaX: number;
  /** Pixels moved down. */
  deltaY: number;
}

/**
 * What gestures are worked out with.
 */
export type PreviewCamera = Pick<
  UseSkyfieldGeometryResult,
  "clampNumber" | "roundAngle" | "wrapLongitude"
> &
  Pick<UseSkyfieldPendingWriteResult, "toCameraPose"> &
  Pick<UseSkyfieldProjectionResult, "unprojectScreenPoint"> &
  Pick<
    UseSkyfieldStoreResult,
    | "getSkyfieldCameraPose"
    | "getSkyfieldProjection"
    | "publishLiveSkyfieldCamera"
  > & {
    /** The map the gestures move. */
    projection: SkyfieldProjectionName;
  };

/**
 * What a preview is scheduled with.
 */
export interface PreviewContext extends ZoomContext {
  /** Whether the view was panned. */
  panned: boolean;
}

/**
 * What a gesture is previewed with.
 */
export interface SkyfieldGesturePreview {
  /**
   * The view panned by a pixel delta.
   */
  computePanPosition: (
    current: Readonly<SkyfieldViewPosition>,
    delta: Readonly<PanDelta>,
    surface: HTMLDivElement | null,
  ) => SkyfieldViewPosition;
  /**
   * Whether a pan is not yet written.
   */
  hasPendingPan: (state: Readonly<SkyfieldExplorerState>) => boolean;
  /**
   * Previews a zoom about the center.
   */
  previewZoom: (
    fieldOfViewDegrees: number,
    context: Readonly<ZoomContext>,
  ) => void;
  /**
   * Where a gesture moves from.
   */
  readGestureStart: (
    state: Readonly<SkyfieldExplorerState>,
  ) => SkyfieldViewPosition;
  /**
   * Previews now and writes later.
   */
  schedulePreview: (
    position: Readonly<SkyfieldViewPosition>,
    context: Readonly<PreviewContext>,
  ) => void;
}

/**
 * What useSkyfieldGesturePreview returns.
 */
export interface UseSkyfieldGesturePreviewResult {
  /**
   * The gesture preview, the same object while its parts are.
   */
  preview: SkyfieldGesturePreview;
}

/**
 * The gesture a preview belongs to.
 */
export interface ZoomContext {
  /** The gesture in progress. */
  state: SkyfieldExplorerState;
  /** Writes where it ends. */
  writeViewPosition: WriteSkyfieldViewPosition;
}
