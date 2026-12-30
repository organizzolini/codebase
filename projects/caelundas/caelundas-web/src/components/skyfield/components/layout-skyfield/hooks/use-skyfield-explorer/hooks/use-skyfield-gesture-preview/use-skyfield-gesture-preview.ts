import { useMemo } from "react";

import { useSkyfieldGeometry } from "../../../../../../hooks/use-skyfield-overrides/hooks/use-skyfield-geometry/use-skyfield-geometry";
import { useSkyfieldStore } from "../../../../../../hooks/use-skyfield-store/use-skyfield-store";
import {
  DEFAULT_OPTIONS,
  MINIMUM_FIELD_OF_VIEW_DEGREES,
  WIDEST_FIELDS_OF_VIEW,
} from "../../../../../../hooks/use-skyfield/skyfield.constants";
import {
  SKYFIELD_ALTITUDES,
  SKYFIELD_PROJECTION_FAMILIES,
} from "../../../../../skyfield-canvas/hooks/use-skyfield-view/skyfield-projection.constants";
import {
  EXPLORER_COMMIT_MILLISECONDS,
  POLE_FLIP_BLEND_PIXELS,
} from "../../use-skyfield-explorer.constants";

import type { SkyfieldProjectionName } from "../../../../../../hooks/use-skyfield/skyfield.types";
import type {
  SkyfieldExplorerState,
  SkyfieldViewPosition,
} from "../../use-skyfield-explorer.types";
import type { UseSkyfieldPendingWriteResult } from "../use-skyfield-pending-write/use-skyfield-pending-write.types";
import type {
  PanDelta,
  PreviewCamera,
  PreviewContext,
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
  projection: SkyfieldProjectionName,
): UseSkyfieldGesturePreviewResult {
  // 🪝 Hooks
  const { clampNumber, roundAngle, wrapLongitude } = useSkyfieldGeometry();
  const {
    getSkyfieldCameraPose,
    getSkyfieldProjection,
    publishLiveSkyfieldCamera,
  } = useSkyfieldStore();
  const preview: SkyfieldGesturePreview = useMemo(() => {
    const camera = {
      clampNumber,
      getSkyfieldCameraPose,
      getSkyfieldProjection,
      projection,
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
      ) => panPosition(camera, current, { delta, surface }),
      hasPendingPan,
      previewZoom: (
        fieldOfViewDegrees: number,
        context: Readonly<ZoomContext>,
      ) => {
        zoomPreview(camera, fieldOfViewDegrees, context);
      },
      readGestureStart: (state: Readonly<SkyfieldExplorerState>) =>
        gestureStart(camera, state),
      schedulePreview: (
        position: Readonly<SkyfieldViewPosition>,
        context: Readonly<PreviewContext>,
      ) => {
        startPreview(camera, position, context);
      },
    };
  }, [
    clampNumber,
    getSkyfieldCameraPose,
    getSkyfieldProjection,
    projection,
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
  { clampNumber, projection, roundAngle }: Readonly<PreviewCamera>,
  degrees: number,
): number {
  return clampNumber(
    roundAngle(degrees),
    MINIMUM_FIELD_OF_VIEW_DEGREES,
    WIDEST_FIELDS_OF_VIEW[SKYFIELD_PROJECTION_FAMILIES[projection]],
  );
}

/** Where a gesture moves from: an unwritten pan, else the pose on screen. */
function gestureStart(
  camera: Readonly<PreviewCamera>,
  state: Readonly<SkyfieldExplorerState>,
): SkyfieldViewPosition {
  const pose = camera.getSkyfieldCameraPose();

  if (pose === undefined || hasPendingPan(state)) {
    return state.pending;
  }

  const { maximum, minimum, offset } = SKYFIELD_ALTITUDES[pose.projection];

  return {
    bottomAltitudeDegrees: camera.clampNumber(
      camera.roundAngle(pose.altitudeDegrees - offset),
      minimum - offset,
      maximum - offset,
    ),
    longitudeDegrees: camera.wrapLongitude(pose.longitudeDegrees),
    verticalFieldOfViewDegrees: clampFieldOfView(
      camera,
      DEFAULT_OPTIONS.verticalFieldOfViewDegrees / pose.zoom,
    ),
  };
}

/** Whether a pan is previewed and not yet written. */
function hasPendingPan(state: Readonly<SkyfieldExplorerState>): boolean {
  return state.commitTimer !== undefined && state.panned;
}

/** Computes a panned camera position from pixel deltas, reversing rotation beyond a polar map's pole and about the south one. */
function panPosition(
  {
    clampNumber,
    getSkyfieldProjection,
    projection,
    roundAngle,
    wrapLongitude,
  }: Readonly<PreviewCamera>,
  current: Readonly<SkyfieldViewPosition>,
  {
    delta,
    surface,
  }: Readonly<{ delta: Readonly<PanDelta>; surface: HTMLDivElement | null }>,
): SkyfieldViewPosition {
  const height = Math.max(1, surface?.clientHeight ?? 800);
  const degreesPerPixel = current.verticalFieldOfViewDegrees / height;
  const { maximum, minimum, offset } = SKYFIELD_ALTITUDES[projection];
  const drawn =
    SKYFIELD_PROJECTION_FAMILIES[projection] === "polar"
      ? getSkyfieldProjection()
      : undefined;
  const poleY =
    drawn &&
    drawn.canvas.getBoundingClientRect().top + drawn.view.frame.origin.y;
  const poleSign = drawn?.view.frame.pole === "south" ? -1 : 1;
  const horizontalDirection =
    poleY === undefined
      ? 1
      : poleSign *
        clampNumber((delta.clientY - poleY) / POLE_FLIP_BLEND_PIXELS, -1, 1);

  return {
    bottomAltitudeDegrees: clampNumber(
      roundAngle(
        current.bottomAltitudeDegrees + delta.deltaY * degreesPerPixel,
      ),
      minimum - offset,
      maximum - offset,
    ),
    longitudeDegrees: wrapLongitude(
      current.longitudeDegrees +
        delta.deltaX * degreesPerPixel * horizontalDirection,
    ),
    verticalFieldOfViewDegrees: current.verticalFieldOfViewDegrees,
  };
}

/** Publishes a 60fps live camera preview and schedules a debounced URL commit; an ellipse an upright drag leaves as it was needs neither. */
function startPreview(
  camera: Readonly<PreviewCamera>,
  position: Readonly<SkyfieldViewPosition>,
  context: Readonly<PreviewContext>,
): void {
  const { projection, publishLiveSkyfieldCamera, toCameraPose } = camera;
  const { panned, state, writeViewPosition } = context;

  if (SKYFIELD_PROJECTION_FAMILIES[projection] === "ellipse") {
    const start = gestureStart(camera, state);

    if (
      position.longitudeDegrees === start.longitudeDegrees &&
      position.verticalFieldOfViewDegrees === start.verticalFieldOfViewDegrees
    ) {
      return;
    }
  }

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
  camera: Readonly<PreviewCamera>,
  fieldOfViewDegrees: number,
  context: Readonly<ZoomContext>,
): void {
  const { state } = context;

  startPreview(
    camera,
    {
      ...gestureStart(camera, state),
      verticalFieldOfViewDegrees: clampFieldOfView(camera, fieldOfViewDegrees),
    },
    { ...context, panned: hasPendingPan(state) },
  );
}
