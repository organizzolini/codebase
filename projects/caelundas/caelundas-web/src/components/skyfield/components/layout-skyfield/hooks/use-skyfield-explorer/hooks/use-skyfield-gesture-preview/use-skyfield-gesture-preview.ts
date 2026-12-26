import { useMemo } from "react";

import { useSkyfieldGeometry } from "../../../../../../hooks/use-skyfield-overrides/hooks/use-skyfield-geometry/use-skyfield-geometry";
import { useSkyfieldStore } from "../../../../../../hooks/use-skyfield-store/use-skyfield-store";
import {
  CENTER_ALTITUDE_OFFSET_DEGREES,
  DEFAULT_OPTIONS,
  MAXIMUM_ALTITUDE_OFFSET_DEGREES,
  MAXIMUM_FIELD_OF_VIEW_DEGREES,
  MINIMUM_ALTITUDE_OFFSET_DEGREES,
  MINIMUM_FIELD_OF_VIEW_DEGREES,
} from "../../../../../../hooks/use-skyfield/skyfield.constants";
import {
  EXPLORER_COMMIT_MILLISECONDS,
  POLE_FLIP_BLEND_PIXELS,
} from "../../use-skyfield-explorer.constants";

import type {
  SkyfieldExplorerState,
  SkyfieldViewPosition,
} from "../../use-skyfield-explorer.types";
import type { UseSkyfieldPendingWriteResult } from "../use-skyfield-pending-write/use-skyfield-pending-write.types";
import type {
  PanDelta,
  PreviewContext,
  PreviewTools,
  SkyfieldGesturePreview,
  UseSkyfieldGesturePreviewResult,
  ZoomContext,
} from "./use-skyfield-gesture-preview.types";

// 🧩 Hook

/**
 * Works out where a gesture moves the view, and previews it live.
 */
export function useSkyfieldGesturePreview(
  toCameraPose: UseSkyfieldPendingWriteResult["toCameraPose"],
): UseSkyfieldGesturePreviewResult {
  // 🪝 Hooks
  const { clampNumber, roundAngle, wrapLongitude } = useSkyfieldGeometry();
  const {
    getSkyfieldCameraPose,
    getSkyfieldProjection,
    publishLiveSkyfieldCamera,
  } = useSkyfieldStore();
  const preview: SkyfieldGesturePreview = useMemo(() => {
    const tools = {
      clampNumber,
      getSkyfieldCameraPose,
      getSkyfieldProjection,
      publishLiveSkyfieldCamera,
      roundAngle,
      toCameraPose,
      wrapLongitude,
    };

    return {
      computePanPosition: (
        current: Readonly<SkyfieldViewPosition>,
        delta: Readonly<PanDelta>,
        surface: HTMLDivElement | null,
      ) => panPosition(tools, current, { delta, surface }),
      hasPendingPan,
      previewZoom: (
        fieldOfViewDegrees: number,
        context: Readonly<ZoomContext>,
      ) => {
        zoomPreview(tools, fieldOfViewDegrees, context);
      },
      readGestureStart: (state: Readonly<SkyfieldExplorerState>) =>
        gestureStart(tools, state),
      schedulePreview: (
        position: Readonly<SkyfieldViewPosition>,
        context: Readonly<PreviewContext>,
      ) => {
        startPreview(tools, position, context);
      },
    };
  }, [
    clampNumber,
    getSkyfieldCameraPose,
    getSkyfieldProjection,
    publishLiveSkyfieldCamera,
    roundAngle,
    toCameraPose,
    wrapLongitude,
  ]);

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { preview };
}

// 🔏 Private Functions

/** A field of view rounded for the link and kept within the zoom limits. */
function clampFieldOfView(
  { clampNumber, roundAngle }: Readonly<PreviewTools>,
  degrees: number,
): number {
  return clampNumber(
    roundAngle(degrees),
    MINIMUM_FIELD_OF_VIEW_DEGREES,
    MAXIMUM_FIELD_OF_VIEW_DEGREES,
  );
}

/** Where a gesture moves from: an unwritten pan, else the pose on screen. */
function gestureStart(
  tools: Readonly<PreviewTools>,
  state: Readonly<SkyfieldExplorerState>,
): SkyfieldViewPosition {
  const pose = tools.getSkyfieldCameraPose();

  if (pose === undefined || hasPendingPan(state)) {
    return state.pending;
  }

  return {
    bottomAltitudeDegrees: tools.clampNumber(
      tools.roundAngle(pose.altitudeDegrees - CENTER_ALTITUDE_OFFSET_DEGREES),
      MINIMUM_ALTITUDE_OFFSET_DEGREES,
      MAXIMUM_ALTITUDE_OFFSET_DEGREES,
    ),
    longitudeDegrees: tools.wrapLongitude(pose.longitudeDegrees),
    verticalFieldOfViewDegrees: clampFieldOfView(
      tools,
      DEFAULT_OPTIONS.verticalFieldOfViewDegrees / pose.zoom,
    ),
  };
}

/** Whether a pan is previewed and not yet written. */
function hasPendingPan(state: Readonly<SkyfieldExplorerState>): boolean {
  return state.commitTimer !== undefined && state.panned;
}

/** Computes a panned skyfield camera position from pixel deltas, reversing rotation above Polaris. */
function panPosition(
  {
    clampNumber,
    getSkyfieldProjection,
    roundAngle,
    wrapLongitude,
  }: Readonly<PreviewTools>,
  current: Readonly<SkyfieldViewPosition>,
  {
    delta,
    surface,
  }: Readonly<{ delta: Readonly<PanDelta>; surface: HTMLDivElement | null }>,
): SkyfieldViewPosition {
  const height = Math.max(1, surface?.clientHeight ?? 800);
  const degreesPerPixel = current.verticalFieldOfViewDegrees / height;
  const projection = getSkyfieldProjection();
  const poleY =
    projection &&
    projection.canvas.getBoundingClientRect().top +
      projection.view.frame.pole.y;
  const horizontalDirection =
    poleY === undefined
      ? 1
      : clampNumber((delta.clientY - poleY) / POLE_FLIP_BLEND_PIXELS, -1, 1);

  return {
    bottomAltitudeDegrees: clampNumber(
      roundAngle(
        current.bottomAltitudeDegrees + delta.deltaY * degreesPerPixel,
      ),
      MINIMUM_ALTITUDE_OFFSET_DEGREES,
      MAXIMUM_ALTITUDE_OFFSET_DEGREES,
    ),
    longitudeDegrees: wrapLongitude(
      current.longitudeDegrees +
        delta.deltaX * degreesPerPixel * horizontalDirection,
    ),
    verticalFieldOfViewDegrees: current.verticalFieldOfViewDegrees,
  };
}

/** Publishes a 60fps live camera preview and schedules a debounced URL commit. */
function startPreview(
  { publishLiveSkyfieldCamera, toCameraPose }: Readonly<PreviewTools>,
  position: Readonly<SkyfieldViewPosition>,
  context: Readonly<PreviewContext>,
): void {
  const { panned, state, writeViewPosition } = context;

  state.panned = panned;
  state.pending = position;
  publishLiveSkyfieldCamera(
    toCameraPose(position),
    panned ? "release" : "zoom",
  );
  clearTimeout(state.commitTimer);
  state.commitTimer = setTimeout(() => {
    state.commitTimer = undefined;
    writeViewPosition(state.pending, state.panned);
  }, EXPLORER_COMMIT_MILLISECONDS);
}

/** Previews a zoom about the center, which keeps the focus. */
function zoomPreview(
  tools: Readonly<PreviewTools>,
  fieldOfViewDegrees: number,
  context: Readonly<ZoomContext>,
): void {
  const { state } = context;

  startPreview(
    tools,
    {
      ...gestureStart(tools, state),
      verticalFieldOfViewDegrees: clampFieldOfView(tools, fieldOfViewDegrees),
    },
    { ...context, panned: hasPendingPan(state) },
  );
}
