import { useMemo } from "react";

import { useSkyfieldGeometry } from "../../../../../../hooks/use-skyfield-overrides/hooks/use-skyfield-geometry/use-skyfield-geometry";
import { useSkyfieldStore } from "../../../../../../hooks/use-skyfield-store/use-skyfield-store";
import {
  SKYFIELD_ALTITUDES,
  SKYFIELD_PROJECTION_FAMILIES,
  WIDEST_FIELDS_OF_VIEW,
} from "../../../../../../hooks/use-skyfield/projection-tables.constants";
import {
  DEFAULT_OPTIONS,
  MINIMUM_FIELD_OF_VIEW_DEGREES,
} from "../../../../../../hooks/use-skyfield/skyfield.constants";
import { useSkyfieldProjection } from "../../../../../skyfield-canvas/hooks/use-skyfield-view/hooks/use-skyfield-projection/use-skyfield-projection";
import { RADIANS_PER_DEGREE } from "../../../../../skyfield-canvas/skyfield-canvas.constants";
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
  const { unprojectScreenPoint } = useSkyfieldProjection();
  const preview: SkyfieldGesturePreview = useMemo(() => {
    const camera = {
      clampNumber,
      getSkyfieldCameraPose,
      getSkyfieldProjection,
      projection,
      publishLiveSkyfieldCamera,
      roundAngle,
      toCameraPose,
      unprojectScreenPoint,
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
    unprojectScreenPoint,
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
    WIDEST_FIELDS_OF_VIEW[projection],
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

/** Computes a panned camera position from pixel deltas, turning a polar map the way the sky under the pointer runs. */
function panPosition(
  camera: Readonly<PreviewCamera>,
  current: Readonly<SkyfieldViewPosition>,
  {
    delta,
    surface,
  }: Readonly<{ delta: Readonly<PanDelta>; surface: HTMLDivElement | null }>,
): SkyfieldViewPosition {
  const { clampNumber, projection, roundAngle, wrapLongitude } = camera;
  const height = Math.max(1, surface?.clientHeight ?? 800);
  const degreesPerPixel = current.verticalFieldOfViewDegrees / height;
  const { maximum, minimum, offset } = SKYFIELD_ALTITUDES[projection];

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
        delta.deltaX * degreesPerPixel * turnDirection(camera, delta.clientY),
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

/** How a drag to the right turns the sky under the pointer: 1, or -1 past a pole, through 0 at it. */
function turnDirection(
  {
    clampNumber,
    getSkyfieldProjection,
    projection,
    unprojectScreenPoint,
  }: Readonly<PreviewCamera>,
  clientY: number,
): number {
  const drawn =
    SKYFIELD_PROJECTION_FAMILIES[projection] === "polar"
      ? getSkyfieldProjection()
      : undefined;

  if (drawn === undefined) {
    return 1;
  }

  const { frame, mapEdge } = drawn.view;
  const { origin, pole, rotationDegrees, scale } = frame;
  const top = drawn.canvas.getBoundingClientRect().top;
  // Off the map, as at its edge.
  const [hours, degrees] = unprojectScreenPoint(frame, {
    x: origin.x,
    y: clampNumber(
      clientY - top,
      origin.y - mapEdge.halfHeight,
      origin.y + mapEdge.halfHeight,
    ),
  }) ?? [0, 90];
  // About how many pixels from a pole, negative on its far side.
  const beyond =
    (scale / 2) *
    Math.cos(degrees * RADIANS_PER_DEGREE) *
    Math.cos((hours * 15 - 180 + rotationDegrees) * RADIANS_PER_DEGREE);

  return (
    (pole === "south" ? -1 : 1) *
    clampNumber(beyond / POLE_FLIP_BLEND_PIXELS, -1, 1)
  );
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
