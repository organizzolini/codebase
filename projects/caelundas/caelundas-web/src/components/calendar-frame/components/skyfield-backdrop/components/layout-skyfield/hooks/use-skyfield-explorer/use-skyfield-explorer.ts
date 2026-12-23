import { useRouterState } from "@tanstack/react-router";
import { useEffect, useMemo, useRef as useReference, useState } from "react";

import {
  clampNumber,
  roundAngle,
  wrapLongitude,
} from "../../../../hooks/use-skyfield-overrides/skyfield-geometry.utilities";
import {
  getSkyfieldCameraPose,
  getSkyfieldProjection,
  publishLiveSkyfieldCamera,
} from "../../../../hooks/use-skyfield-overrides/skyfield-store.utilities";
import { useSkyfieldOverrides } from "../../../../hooks/use-skyfield-overrides/use-skyfield-overrides";
import { formatSkyfieldTarget } from "../../../../hooks/use-skyfield-target/skyfield-target.utilities";
import { useSkyfieldTarget } from "../../../../hooks/use-skyfield-target/use-skyfield-target";
import { OPEN_OVERLAY_SELECTOR } from "../../../../hooks/use-skyfield-target/use-skyfield-target.constants";
import {
  CENTER_ALTITUDE_OFFSET_DEGREES,
  DEFAULT_OPTIONS,
  MAXIMUM_ALTITUDE_OFFSET_DEGREES,
  MAXIMUM_FIELD_OF_VIEW_DEGREES,
  MINIMUM_ALTITUDE_OFFSET_DEGREES,
  MINIMUM_FIELD_OF_VIEW_DEGREES,
} from "../../../../hooks/use-skyfield/skyfield.constants";

import { useSkyfieldHover } from "./hooks/use-skyfield-hover/use-skyfield-hover";
import { useSkyfieldPendingWrite } from "./hooks/use-skyfield-pending-write/use-skyfield-pending-write";
import {
  cancelPendingWrite,
  toCameraPose,
  writePending,
} from "./hooks/use-skyfield-pending-write/use-skyfield-pending-write.utilities";
import { useSkyfieldPinch } from "./hooks/use-skyfield-pinch/use-skyfield-pinch";
import {
  EXPLORER_COMMIT_MILLISECONDS,
  POLE_FLIP_BLEND_PIXELS,
  WHEEL_ZOOM_SENSITIVITY,
} from "./use-skyfield-explorer.constants";

import type { UseSkyfieldHitIndexResult } from "./hooks/use-skyfield-hit-index/use-skyfield-hit-index.types";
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
  const { stateReference, writeViewPosition } = useSkyfieldPendingWrite(
    settings,
    targeting.target,
  );
  const hover = useSkyfieldHover({
    constellationCards: settings.constellationCards,
    readHit,
    starCards: settings.starCards,
  });
  const pinch = useSkyfieldPinch();
  const surfaceReference = useReference<HTMLDivElement | null>(null);
  const [dragging, setDragging] = useState(false);

  // 🏗 Setup
  const handlers = useMemo(
    () =>
      createPointerHandlers({
        hover,
        pinch,
        setDragging,
        state: stateReference.current,
        surfaceReference,
        targeting,
        writeViewPosition,
      }),
    [hover, pinch, targeting, writeViewPosition],
  );

  // 💪 Handlers

  // ♻️ Lifecycle
  useEffect(() => {
    // Noted on the way down: the press itself closes the menu.
    const noteOverlay = (event: Event): void => {
      // A second finger lands after the first has closed it.
      if ("isPrimary" in event && event.isPrimary === false) {
        return;
      }

      stateReference.current.dismissing =
        document.querySelector(OPEN_OVERLAY_SELECTOR) !== null;
    };

    globalThis.addEventListener("pointerdown", noteOverlay, true);

    return () => {
      globalThis.removeEventListener("pointerdown", noteOverlay, true);
    };
  }, [stateReference]);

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
  const found = hover.readTarget(event.clientX, event.clientY);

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

/** Builds pointer down, move, up and cancel handlers for the skyfield surface. */
function createPointerHandlers(
  context: Readonly<{
    hover: ReturnType<typeof useSkyfieldHover>;
    pinch: ReturnType<typeof useSkyfieldPinch>;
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
  const {
    hover,
    pinch,
    state,
    surfaceReference,
    targeting,
    writeViewPosition,
  } = context;

  return {
    cancelDrag: (event) => {
      finishPointerDrag(event, context);
    },
    endDrag: (event) => {
      // A still press is a click, unless a second finger or a dismissal made it.
      const secondFinger = event.pointerType === "touch" && !event.isPrimary;

      const still = finishPointerDrag(event, context)?.moved === false;

      if (still && !secondFinger && !state.dismissing) {
        clickTarget(event, { hover, state, targeting });
      }
    },
    onPointerDown: (event) => {
      if (event.button !== 0) {
        return;
      }

      event.currentTarget.setPointerCapture(event.pointerId);

      const pinching = pinch.press(
        event,
        () => readGestureStart(state).verticalFieldOfViewDegrees,
      );

      if (pinching) {
        // A second finger ends the one-finger drag, which is then no click.
        state.dragOrigin = null;
        context.setDragging(false);
        hover.clearHover();
      } else {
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
      const pinching = pinch.move(event, (degrees) => {
        previewZoom(degrees, { state, writeViewPosition });
      });

      if (!pinching) {
        handlePointerMove(event, {
          hover,
          state,
          surface: surfaceReference.current,
          writeViewPosition,
        });
      }
    },
  };
}

/** Ends the pointer's drag, writing what it moved, and returns where it started. */
function finishPointerDrag(
  event: PointerEvent<HTMLDivElement>,
  context: Readonly<{
    pinch: ReturnType<typeof useSkyfieldPinch>;
    setDragging: (value: boolean) => void;
    state: SkyfieldExplorerState;
    writeViewPosition: WriteSkyfieldViewPosition;
  }>,
): SkyfieldExplorerState["dragOrigin"] {
  const { pinch, setDragging, state, writeViewPosition } = context;
  const pinching = pinch.lift(event, () => {
    writePending(state, writeViewPosition);
  });
  const origin = state.dragOrigin;

  if (pinching || origin?.pointerId !== event.pointerId) {
    return null;
  }

  state.dragOrigin = null;
  setDragging(false);

  if (origin.moved) {
    writePending(state, writeViewPosition);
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

    previewZoom(start.verticalFieldOfViewDegrees * factor, {
      state,
      writeViewPosition,
    });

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

/** Previews a zoom about the center, which keeps the focus. */
function previewZoom(
  fieldOfViewDegrees: number,
  context: Readonly<{
    state: SkyfieldExplorerState;
    writeViewPosition: WriteSkyfieldViewPosition;
  }>,
): void {
  const { state } = context;

  schedulePreview(
    {
      ...readGestureStart(state),
      verticalFieldOfViewDegrees: clampFieldOfView(fieldOfViewDegrees),
    },
    { ...context, panned: hasPendingPan(state) },
  );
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
