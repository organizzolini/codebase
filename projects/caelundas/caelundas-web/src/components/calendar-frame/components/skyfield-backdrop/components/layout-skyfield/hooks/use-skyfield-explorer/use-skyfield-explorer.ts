import { useRouterState } from "@tanstack/react-router";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef as useReference,
  useState,
} from "react";

import { useSkyfieldParameters } from "../../../../../../../query-bar/hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-settings/hooks/use-skyfield-parameters/use-skyfield-parameters";
import {
  clampNumber,
  roundAngle,
  wrapLongitude,
} from "../../../../hooks/use-skyfield-overrides/skyfield-geometry.utilities";
import {
  getSkyfieldCameraPose,
  publishLiveSkyfieldCamera,
} from "../../../../hooks/use-skyfield-overrides/skyfield-store.utilities";
import { useSkyfieldOverrides } from "../../../../hooks/use-skyfield-overrides/use-skyfield-overrides";
import {
  formatSkyfieldTarget,
  toPoseSearch,
} from "../../../../hooks/use-skyfield-target/skyfield-target.utilities";
import { useSkyfieldTarget } from "../../../../hooks/use-skyfield-target/use-skyfield-target";
import {
  CENTER_ALTITUDE_OFFSET_DEGREES,
  DEFAULT_OPTIONS,
  MAXIMUM_ALTITUDE_OFFSET_DEGREES,
  MAXIMUM_FIELD_OF_VIEW_DEGREES,
  MINIMUM_ALTITUDE_OFFSET_DEGREES,
  MINIMUM_FIELD_OF_VIEW_DEGREES,
} from "../../../../hooks/use-skyfield/skyfield.constants";

import { useSkyfieldHover } from "./hooks/use-skyfield-hover/use-skyfield-hover";
import {
  EXPLORER_COMMIT_MILLISECONDS,
  POLE_FLIP_BLEND_PIXELS,
  WHEEL_ZOOM_SENSITIVITY,
} from "./use-skyfield-explorer.constants";

import type { SkyfieldCameraPose } from "../../../../hooks/use-skyfield/skyfield.types";
import type {
  SkyfieldExplorerState,
  SkyfieldViewPosition,
  UseSkyfieldExplorerResult,
  WriteSkyfieldViewPosition,
} from "./use-skyfield-explorer.types";
import type { PointerEvent } from "react";

// 🧩 Hook

/**
 * Handles pointer drag panning, wheel scrolling, pinch/wheel zooming, and hover inspection in the Skyfield layout.
 */
export function useSkyfieldExplorer(): UseSkyfieldExplorerResult {
  // 🪝 Hooks
  const { change } = useSkyfieldParameters();
  const targeting = useSkyfieldTarget();
  const { readSkyfieldOverrides } = useSkyfieldOverrides();
  const settings = useRouterState({
    select: (state: {
      location: { search: Readonly<Record<string, unknown>> };
    }) => readSkyfieldOverrides(state.location.search),
    structuralSharing: true,
  });
  const writeViewPosition = useCallback(
    (position: Readonly<SkyfieldViewPosition>, panned: boolean): void => {
      const search = toPoseSearch(toCameraPose(position));

      // A zoom alone keeps the focus; anything naming the view releases it.
      change(panned ? search : { "skyfield.vFov": search["skyfield.vFov"] });
    },
    [change],
  );
  const hover = useSkyfieldHover({
    constellationCards: settings.constellationCards,
    starCards: settings.starCards,
  });
  const surfaceReference = useReference<HTMLDivElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const stateReference = useReference<SkyfieldExplorerState>({
    commitTimer: undefined,
    dragOrigin: null,
    panned: false,
    pending: {
      bottomAltitudeDegrees: settings.bottomAltitudeDegrees,
      longitudeDegrees: settings.longitudeDegrees,
      verticalFieldOfViewDegrees: settings.verticalFieldOfViewDegrees,
    },
  });

  // 🏗 Setup
  const handlers = useMemo(
    () =>
      createPointerHandlers({
        hover,
        setDragging,
        state: stateReference.current,
        surfaceReference,
        targeting,
        writeViewPosition,
      }),
    [hover, targeting, writeViewPosition],
  );

  // 💪 Handlers

  // ♻️ Lifecycle
  useEffect(
    () => () => {
      clearTimeout(stateReference.current.commitTimer);
      stateReference.current.commitTimer = undefined;
    },
    [],
  );

  useEffect(() => {
    if (
      stateReference.current.dragOrigin === null &&
      stateReference.current.commitTimer === undefined
    ) {
      stateReference.current.pending = {
        bottomAltitudeDegrees: settings.bottomAltitudeDegrees,
        longitudeDegrees: settings.longitudeDegrees,
        verticalFieldOfViewDegrees: settings.verticalFieldOfViewDegrees,
      };
    }

    const surface = surfaceReference.current;
    const listener = (event: WheelEvent): void => {
      handleWheelGesture(event, {
        hover,
        state: stateReference.current,
        surface,
        writeViewPosition,
      });
    };

    surface?.addEventListener("wheel", listener, { passive: false });

    return () => {
      surface?.removeEventListener("wheel", listener);
    };
  }, [
    hover,
    settings.bottomAltitudeDegrees,
    settings.longitudeDegrees,
    settings.verticalFieldOfViewDegrees,
    writeViewPosition,
  ]);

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

// 🔏 Private Functions

/** Drops the write a gesture is waiting to make. */
function cancelPendingWrite(state: SkyfieldExplorerState): void {
  clearTimeout(state.commitTimer);
  state.commitTimer = undefined;
}

/** A field of view rounded for the link and kept within the zoom limits. */
function clampFieldOfView(degrees: number): number {
  return clampNumber(
    roundAngle(degrees),
    MINIMUM_FIELD_OF_VIEW_DEGREES,
    MAXIMUM_FIELD_OF_VIEW_DEGREES,
  );
}

/** Focuses what was clicked, or clears it when it already is the focus. */
function clickTarget(
  event: PointerEvent<HTMLDivElement>,
  context: Readonly<{
    hover: ReturnType<typeof useSkyfieldHover>;
    state: SkyfieldExplorerState;
    targeting: ReturnType<typeof useSkyfieldTarget>;
  }>,
): void {
  const { hover, state, targeting } = context;
  const found = hover.findClickedTarget(event.clientX, event.clientY);

  if (found === undefined) {
    return;
  }

  // A scroll not yet written has already let go, so this focuses again.
  const focused =
    !hasPendingPan(state) &&
    targeting.target !== undefined &&
    formatSkyfieldTarget(found) === formatSkyfieldTarget(targeting.target);

  cancelPendingWrite(state);

  if (focused) {
    targeting.clear();
  } else {
    targeting.focus(found);
  }
}

/** Computes a panned skyfield camera position from pixel deltas, reversing rotation above Polaris. */
function computePanPosition(
  current: Readonly<SkyfieldViewPosition>,
  delta: Readonly<{ clientY: number; deltaX: number; deltaY: number }>,
  surface: HTMLDivElement | null,
): SkyfieldViewPosition {
  const height = Math.max(1, surface?.clientHeight ?? 800);
  const degreesPerPixel = current.verticalFieldOfViewDegrees / height;
  const spinGroup = document.querySelector("[data-skyfield-spin]");
  const poleY =
    typeof SVGGraphicsElement !== "undefined" &&
    spinGroup instanceof SVGGraphicsElement
      ? spinGroup.getScreenCTM()?.f
      : undefined;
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

/** Builds pointer down, move, up and cancel handlers for the skyfield surface. */
function createPointerHandlers(
  context: Readonly<{
    hover: ReturnType<typeof useSkyfieldHover>;
    setDragging: (value: boolean) => void;
    state: SkyfieldExplorerState;
    surfaceReference: { current: HTMLDivElement | null };
    targeting: ReturnType<typeof useSkyfieldTarget>;
    writeViewPosition: WriteSkyfieldViewPosition;
  }>,
): {
  cancelDrag: (event: PointerEvent<HTMLDivElement>) => void;
  endDrag: (event: PointerEvent<HTMLDivElement>) => void;
  onPointerDown: (event: PointerEvent<HTMLDivElement>) => void;
  onPointerMove: (event: PointerEvent<HTMLDivElement>) => void;
} {
  const { hover, state, surfaceReference, targeting, writeViewPosition } =
    context;

  return {
    cancelDrag: (event) => {
      finishPointerDrag(event, context);
    },
    endDrag: (event) => {
      // A press that never moved is a click.
      if (finishPointerDrag(event, context)?.moved === false) {
        clickTarget(event, { hover, state, targeting });
      }
    },
    onPointerDown: (event) => {
      if (event.button === 0) {
        event.currentTarget.setPointerCapture(event.pointerId);
        state.dragOrigin = {
          moved: false,
          pointerId: event.pointerId,
          x: event.clientX,
          y: event.clientY,
        };
        context.setDragging(true);
      }
    },
    onPointerMove: (event) => {
      handlePointerMove(event, {
        hover,
        state,
        surface: surfaceReference.current,
        writeViewPosition,
      });
    },
  };
}

/** Ends the pointer's drag, writing what it moved, and returns where it started. */
function finishPointerDrag(
  event: PointerEvent<HTMLDivElement>,
  context: Readonly<{
    setDragging: (value: boolean) => void;
    state: SkyfieldExplorerState;
    writeViewPosition: WriteSkyfieldViewPosition;
  }>,
): SkyfieldExplorerState["dragOrigin"] {
  const { setDragging, state, writeViewPosition } = context;
  const origin = state.dragOrigin;

  if (origin?.pointerId !== event.pointerId) {
    return null;
  }

  state.dragOrigin = null;
  setDragging(false);

  if (origin.moved && state.commitTimer !== undefined) {
    cancelPendingWrite(state);
    writeViewPosition(state.pending, state.panned);
  }

  return origin;
}

/** Handles pointer movement for dragging or hover hit-testing. */
function handlePointerMove(
  event: PointerEvent<HTMLDivElement>,
  context: Readonly<{
    hover: ReturnType<typeof useSkyfieldHover>;
    state: SkyfieldExplorerState;
    surface: HTMLDivElement | null;
    writeViewPosition: WriteSkyfieldViewPosition;
  }>,
): void {
  const { hover, state, surface, writeViewPosition } = context;
  const origin = state.dragOrigin;

  if (origin?.pointerId !== event.pointerId) {
    hover.updateHover(event.clientX, event.clientY);

    return;
  }

  const deltaX = event.clientX - origin.x;
  const deltaY = event.clientY - origin.y;

  if (!origin.moved && Math.hypot(deltaX, deltaY) >= 4) {
    origin.moved = true;
    hover.clearHover();
  }

  if (origin.moved) {
    origin.x = event.clientX;
    origin.y = event.clientY;
    schedulePreview(
      computePanPosition(
        readGestureStart(state),
        { clientY: event.clientY, deltaX, deltaY },
        surface,
      ),
      { panned: true, state, writeViewPosition },
    );
  }
}

/** Handles wheel/pinch zoom and two-finger wheel panning. */
function handleWheelGesture(
  event: WheelEvent,
  context: Readonly<{
    hover: ReturnType<typeof useSkyfieldHover>;
    state: SkyfieldExplorerState;
    surface: HTMLDivElement | null;
    writeViewPosition: WriteSkyfieldViewPosition;
  }>,
): void {
  const { hover, state, surface, writeViewPosition } = context;

  event.preventDefault();
  hover.clearHover();

  const start = readGestureStart(state);

  if (event.ctrlKey || event.metaKey) {
    const factor = Math.exp(event.deltaY * WHEEL_ZOOM_SENSITIVITY);

    schedulePreview(
      {
        ...start,
        verticalFieldOfViewDegrees: clampFieldOfView(
          start.verticalFieldOfViewDegrees * factor,
        ),
      },
      { panned: hasPendingPan(state), state, writeViewPosition },
    );

    return;
  }

  schedulePreview(
    computePanPosition(
      start,
      { clientY: event.clientY, deltaX: -event.deltaX, deltaY: -event.deltaY },
      surface,
    ),
    { panned: true, state, writeViewPosition },
  );
}

/** Whether a pan is previewed and not yet written. */
function hasPendingPan(state: Readonly<SkyfieldExplorerState>): boolean {
  return state.commitTimer !== undefined && state.panned;
}

/** Where a gesture moves from: an unwritten pan, else the pose on screen. */
function readGestureStart(
  state: Readonly<SkyfieldExplorerState>,
): SkyfieldViewPosition {
  const pose = getSkyfieldCameraPose();

  if (pose === undefined || hasPendingPan(state)) {
    return state.pending;
  }

  return {
    bottomAltitudeDegrees: clampNumber(
      roundAngle(pose.altitudeDegrees - CENTER_ALTITUDE_OFFSET_DEGREES),
      MINIMUM_ALTITUDE_OFFSET_DEGREES,
      MAXIMUM_ALTITUDE_OFFSET_DEGREES,
    ),
    longitudeDegrees: wrapLongitude(pose.longitudeDegrees),
    verticalFieldOfViewDegrees: clampFieldOfView(
      DEFAULT_OPTIONS.verticalFieldOfViewDegrees / pose.zoom,
    ),
  };
}

/** Publishes a 60fps live camera preview and schedules a debounced URL commit. */
function schedulePreview(
  position: Readonly<SkyfieldViewPosition>,
  context: Readonly<{
    panned: boolean;
    state: SkyfieldExplorerState;
    writeViewPosition: WriteSkyfieldViewPosition;
  }>,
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

/** The camera pose showing a view position. */
function toCameraPose(
  position: Readonly<SkyfieldViewPosition>,
): SkyfieldCameraPose {
  return {
    altitudeDegrees:
      position.bottomAltitudeDegrees + CENTER_ALTITUDE_OFFSET_DEGREES,
    longitudeDegrees: position.longitudeDegrees,
    zoom:
      DEFAULT_OPTIONS.verticalFieldOfViewDegrees /
      position.verticalFieldOfViewDegrees,
  };
}
