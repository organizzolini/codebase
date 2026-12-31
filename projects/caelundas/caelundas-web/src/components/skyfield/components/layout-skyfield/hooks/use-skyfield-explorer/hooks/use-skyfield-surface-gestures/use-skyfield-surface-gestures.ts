import { useEffect, useMemo, useState } from "react";

import { useSkyfieldTargetLinks } from "../../../../../../hooks/use-skyfield-target/hooks/use-skyfield-target-links/use-skyfield-target-links";
import { OPEN_OVERLAY_SELECTOR } from "../../../../../../hooks/use-skyfield-target/use-skyfield-target.constants";
import { WHEEL_ZOOM_SENSITIVITY } from "../../use-skyfield-explorer.constants";
import { useSkyfieldGesturePreview } from "../use-skyfield-gesture-preview/use-skyfield-gesture-preview";
import { useSkyfieldPinch } from "../use-skyfield-pinch/use-skyfield-pinch";

import type { useSkyfieldTarget } from "../../../../../../hooks/use-skyfield-target/use-skyfield-target";
import type {
  GestureMoves,
  SkyfieldExplorerState,
  WriteSkyfieldViewPosition,
} from "../../use-skyfield-explorer.types";
import type { useSkyfieldHover } from "../use-skyfield-hover/use-skyfield-hover";
import type {
  SkyfieldGestureParameters,
  UseSkyfieldSurfaceGesturesResult,
} from "./use-skyfield-surface-gestures.types";
import type { PointerEvent } from "react";

// 🧩 Hook

/**
 * Turns drags, pinches and wheel scrolls on the surface into camera moves and clicks into focus.
 */
export function useSkyfieldSurfaceGestures(
  parameters: Readonly<SkyfieldGestureParameters>,
): UseSkyfieldSurfaceGesturesResult {
  const { hover, pendingWrite, settings, surfaceReference, targeting } =
    parameters;
  const {
    cancelPendingWrite,
    stateReference,
    toCameraPose,
    writePending,
    writeViewPosition,
  } = pendingWrite;

  // 🪝 Hooks
  const { preview } = useSkyfieldGesturePreview(
    toCameraPose,
    settings.projection,
  );
  const { formatSkyfieldTarget } = useSkyfieldTargetLinks();
  const pinch = useSkyfieldPinch();
  const [dragging, setDragging] = useState(false);

  // 🏗 Setup
  const moves = useMemo(
    () => ({
      cancelPendingWrite,
      formatSkyfieldTarget,
      preview,
      writePending,
    }),
    [cancelPendingWrite, formatSkyfieldTarget, preview, writePending],
  );
  const handlers = useMemo(
    () =>
      createPointerHandlers({
        hover,
        moves,
        pinch,
        setDragging,
        state: stateReference.current,
        surfaceReference,
        targeting,
        writeViewPosition,
      }),
    [hover, pinch, targeting, moves, writeViewPosition],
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

  // The gesture outlives the sky, so nothing of it may reach the next one.
  useEffect(
    () => () => {
      cancelPendingWrite(stateReference.current);
      stateReference.current.dismissing = false;
      stateReference.current.dragOrigin = null;
    },
    [cancelPendingWrite, stateReference],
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
        moves,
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
    moves,
    writeViewPosition,
  ]);

  // 🎁 Result
  return { dragging, handlers };
}

// 🔏 Private Functions

/** Focuses what was clicked, or clears it when it already is the focus. */
function clickTarget(
  event: PointerEvent<HTMLDivElement>,
  context: Readonly<{
    hover: ReturnType<typeof useSkyfieldHover>;
    moves: Readonly<GestureMoves>;
    state: SkyfieldExplorerState;
    targeting: ReturnType<typeof useSkyfieldTarget>;
  }>,
): void {
  const { hover, moves, state, targeting } = context;
  const found = hover.readTarget(event.clientX, event.clientY);

  if (found === undefined) {
    return;
  }

  // A scroll not yet written has already let go, so this focuses again.
  const focused =
    !moves.preview.hasPendingPan(state) &&
    targeting.target !== undefined &&
    moves.formatSkyfieldTarget(found) ===
      moves.formatSkyfieldTarget(targeting.target);

  moves.cancelPendingWrite(state);

  if (focused) {
    targeting.clear();
  } else {
    targeting.focus(found);
  }
}

/** Builds pointer down, move, up and cancel handlers for the skyfield surface. */
function createPointerHandlers(
  context: Readonly<{
    hover: ReturnType<typeof useSkyfieldHover>;
    moves: Readonly<GestureMoves>;
    pinch: ReturnType<typeof useSkyfieldPinch>;
    setDragging: (value: boolean) => void;
    state: SkyfieldExplorerState;
    surfaceReference: { current: HTMLDivElement | null };
    targeting: ReturnType<typeof useSkyfieldTarget>;
    writeViewPosition: WriteSkyfieldViewPosition;
  }>,
): UseSkyfieldSurfaceGesturesResult["handlers"] {
  const {
    hover,
    moves,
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
        clickTarget(event, { hover, moves, state, targeting });
      }
    },
    onPointerDown: (event) => {
      if (event.button !== 0) {
        return;
      }

      event.currentTarget.setPointerCapture(event.pointerId);

      const pinching = pinch.press(
        event,
        () => moves.preview.readGestureStart(state).verticalFieldOfViewDegrees,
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
        moves.preview.previewZoom(degrees, { state, writeViewPosition });
      });

      if (!pinching) {
        handlePointerMove(event, {
          hover,
          moves,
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
    moves: Readonly<GestureMoves>;
    pinch: ReturnType<typeof useSkyfieldPinch>;
    setDragging: (value: boolean) => void;
    state: SkyfieldExplorerState;
    writeViewPosition: WriteSkyfieldViewPosition;
  }>,
): SkyfieldExplorerState["dragOrigin"] {
  const { moves, pinch, setDragging, state, writeViewPosition } = context;
  const pinching = pinch.lift(event, () => {
    moves.writePending(state, writeViewPosition);
  });
  const origin = state.dragOrigin;

  if (pinching || origin?.pointerId !== event.pointerId) {
    return null;
  }

  state.dragOrigin = null;
  setDragging(false);

  if (origin.moved) {
    moves.writePending(state, writeViewPosition);
  }

  return origin;
}

/** Handles pointer movement for dragging or hover hit-testing. */
function handlePointerMove(
  event: PointerEvent<HTMLDivElement>,
  context: Readonly<{
    hover: ReturnType<typeof useSkyfieldHover>;
    moves: Readonly<GestureMoves>;
    state: SkyfieldExplorerState;
    surface: HTMLDivElement | null;
    writeViewPosition: WriteSkyfieldViewPosition;
  }>,
): void {
  const { hover, moves, state, surface, writeViewPosition } = context;
  const { preview } = moves;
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
    preview.schedulePreview(
      preview.computePanPosition(
        preview.readGestureStart(state),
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
    moves: Readonly<GestureMoves>;
    state: SkyfieldExplorerState;
    surface: HTMLDivElement | null;
    writeViewPosition: WriteSkyfieldViewPosition;
  }>,
): void {
  const { hover, moves, state, surface, writeViewPosition } = context;
  const { preview } = moves;

  event.preventDefault();
  hover.clearHover();

  const start = preview.readGestureStart(state);

  if (event.ctrlKey || event.metaKey) {
    const factor = Math.exp(event.deltaY * WHEEL_ZOOM_SENSITIVITY);

    preview.previewZoom(start.verticalFieldOfViewDegrees * factor, {
      state,
      writeViewPosition,
    });

    return;
  }

  preview.schedulePreview(
    preview.computePanPosition(
      start,
      { clientY: event.clientY, deltaX: -event.deltaX, deltaY: -event.deltaY },
      surface,
    ),
    { panned: true, state, writeViewPosition },
  );
}
