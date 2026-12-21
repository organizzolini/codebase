import { useNavigate, useRouterState } from "@tanstack/react-router";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef as useReference,
  useState,
} from "react";

import {
  clampNumber,
  computeFocusTarget,
  roundAngle,
  wrapLongitude,
} from "../../../../hooks/use-skyfield-overrides/skyfield-geometry.utilities";
import { publishLiveSkyfieldCamera } from "../../../../hooks/use-skyfield-overrides/skyfield-store.utilities";
import { useSkyfieldOverrides } from "../../../../hooks/use-skyfield-overrides/use-skyfield-overrides";
import {
  CENTER_ALTITUDE_OFFSET_DEGREES,
  DEFAULT_OBSERVER,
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

import type {
  SkyfieldViewPosition,
  UseSkyfieldExplorerResult,
} from "./use-skyfield-explorer.types";
import type { PointerEvent } from "react";

// 🧩 Hook

/**
 * Handles pointer drag panning, wheel scrolling, pinch/wheel zooming, and hover inspection in the Skyfield layout.
 */
export function useSkyfieldExplorer(): UseSkyfieldExplorerResult {
  // 🪝 Hooks
  const navigate = useNavigate();
  const { readSkyfieldOverrides } = useSkyfieldOverrides();
  const settings = useRouterState({
    select: (state: {
      location: { search: Readonly<Record<string, unknown>> };
    }) => readSkyfieldOverrides(state.location.search),
    structuralSharing: true,
  });
  const writeViewPosition = useCallback(
    (position: Readonly<SkyfieldViewPosition>): void => {
      void navigate({
        replace: true,
        search: (previous) => ({
          ...previous,
          "skyfield.altBottom":
            position.bottomAltitudeDegrees ===
            DEFAULT_OPTIONS.bottomAltitudeDegrees
              ? undefined
              : position.bottomAltitudeDegrees,
          "skyfield.lon":
            position.longitudeDegrees === DEFAULT_OBSERVER.longitudeDegrees
              ? undefined
              : position.longitudeDegrees,
          "skyfield.vFov":
            position.verticalFieldOfViewDegrees ===
            DEFAULT_OPTIONS.verticalFieldOfViewDegrees
              ? undefined
              : position.verticalFieldOfViewDegrees,
        }),
        to: ".",
      });
    },
    [navigate],
  );
  const hover = useSkyfieldHover({
    constellationCards: settings.constellationCards,
    starCards: settings.starCards,
  });
  const surfaceReference = useReference<HTMLDivElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const stateReference = useReference({
    commitTimer: undefined as ReturnType<typeof setTimeout> | undefined,
    dragOrigin: null as null | {
      moved: boolean;
      pointerId: number;
      x: number;
      y: number;
    },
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
        writeViewPosition,
      }),
    [hover, writeViewPosition],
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
    onPointerCancel: handlers.endDrag,
    onPointerDown: handlers.onPointerDown,
    onPointerLeave: hover.clearHover,
    onPointerMove: handlers.onPointerMove,
    onPointerUp: handlers.endDrag,
    surfaceRef: surfaceReference,
  };
}

// 🔏 Private Functions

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

/** Builds pointer down, move, and up/cancel handlers for the skyfield surface. */
function createPointerHandlers(
  context: Readonly<{
    hover: ReturnType<typeof useSkyfieldHover>;
    setDragging: (value: boolean) => void;
    state: {
      commitTimer: ReturnType<typeof setTimeout> | undefined;
      dragOrigin: null | {
        moved: boolean;
        pointerId: number;
        x: number;
        y: number;
      };
      pending: SkyfieldViewPosition;
    };
    surfaceReference: { current: HTMLDivElement | null };
    writeViewPosition: (position: Readonly<SkyfieldViewPosition>) => void;
  }>,
): {
  endDrag: (event: PointerEvent<HTMLDivElement>) => void;
  onPointerDown: (event: PointerEvent<HTMLDivElement>) => void;
  onPointerMove: (event: PointerEvent<HTMLDivElement>) => void;
} {
  const { hover, setDragging, state, surfaceReference, writeViewPosition } =
    context;

  return {
    endDrag: (event) => {
      finishPointerDrag(event, {
        hover,
        setDragging,
        state,
        writeViewPosition,
      });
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
        setDragging(true);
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

/** Completes a pointer drag or triggers click-to-focus on a celestial body. */
function finishPointerDrag(
  event: PointerEvent<HTMLDivElement>,
  context: Readonly<{
    hover: ReturnType<typeof useSkyfieldHover>;
    setDragging: (value: boolean) => void;
    state: {
      commitTimer: ReturnType<typeof setTimeout> | undefined;
      dragOrigin: null | {
        moved: boolean;
        pointerId: number;
        x: number;
        y: number;
      };
      pending: SkyfieldViewPosition;
    };
    writeViewPosition: (position: Readonly<SkyfieldViewPosition>) => void;
  }>,
): void {
  const { hover, setDragging, state, writeViewPosition } = context;
  const origin = state.dragOrigin;

  if (origin?.pointerId !== event.pointerId) {
    return;
  }

  state.dragOrigin = null;
  setDragging(false);

  if (!origin.moved) {
    const body = hover.findClickedBody(event.clientX, event.clientY);

    if (body !== undefined) {
      const focus = computeFocusTarget(
        {
          declinationDegrees: body.declinationDegrees,
          rightAscensionHours: body.rightAscensionHours,
        },
        50,
      );

      writeViewPosition({
        bottomAltitudeDegrees: focus.altBottom,
        longitudeDegrees: focus.lon,
        verticalFieldOfViewDegrees: focus.vFov,
      });
    }
  }

  if (state.commitTimer !== undefined) {
    clearTimeout(state.commitTimer);
    state.commitTimer = undefined;
    writeViewPosition(state.pending);
  }
}

/** Handles pointer movement for dragging or hover hit-testing. */
function handlePointerMove(
  event: PointerEvent<HTMLDivElement>,
  context: Readonly<{
    hover: ReturnType<typeof useSkyfieldHover>;
    state: {
      commitTimer: ReturnType<typeof setTimeout> | undefined;
      dragOrigin: null | {
        moved: boolean;
        pointerId: number;
        x: number;
        y: number;
      };
      pending: SkyfieldViewPosition;
    };
    surface: HTMLDivElement | null;
    writeViewPosition: (position: Readonly<SkyfieldViewPosition>) => void;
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
        state.pending,
        { clientY: event.clientY, deltaX, deltaY },
        surface,
      ),
      { state, writeViewPosition },
    );
  }
}

/** Handles wheel/pinch zoom and two-finger wheel panning. */
function handleWheelGesture(
  event: WheelEvent,
  context: Readonly<{
    hover: ReturnType<typeof useSkyfieldHover>;
    state: {
      commitTimer: ReturnType<typeof setTimeout> | undefined;
      pending: SkyfieldViewPosition;
    };
    surface: HTMLDivElement | null;
    writeViewPosition: (position: Readonly<SkyfieldViewPosition>) => void;
  }>,
): void {
  const { hover, state, surface, writeViewPosition } = context;

  event.preventDefault();
  hover.clearHover();

  if (event.ctrlKey || event.metaKey) {
    const factor = Math.exp(event.deltaY * WHEEL_ZOOM_SENSITIVITY);
    const nextFov = clampNumber(
      roundAngle(state.pending.verticalFieldOfViewDegrees * factor),
      MINIMUM_FIELD_OF_VIEW_DEGREES,
      MAXIMUM_FIELD_OF_VIEW_DEGREES,
    );

    schedulePreview(
      { ...state.pending, verticalFieldOfViewDegrees: nextFov },
      { state, writeViewPosition },
    );

    return;
  }

  schedulePreview(
    computePanPosition(
      state.pending,
      { clientY: event.clientY, deltaX: -event.deltaX, deltaY: -event.deltaY },
      surface,
    ),
    { state, writeViewPosition },
  );
}

/** Publishes a 60fps live camera preview and schedules a debounced URL commit. */
function schedulePreview(
  position: Readonly<SkyfieldViewPosition>,
  context: Readonly<{
    state: {
      commitTimer: ReturnType<typeof setTimeout> | undefined;
      pending: SkyfieldViewPosition;
    };
    writeViewPosition: (position: Readonly<SkyfieldViewPosition>) => void;
  }>,
): void {
  const { state, writeViewPosition } = context;

  state.pending = position;
  publishLiveSkyfieldCamera({
    altitudeDegrees:
      position.bottomAltitudeDegrees + CENTER_ALTITUDE_OFFSET_DEGREES,
    longitudeDegrees: position.longitudeDegrees,
    zoom:
      DEFAULT_OPTIONS.verticalFieldOfViewDegrees /
      position.verticalFieldOfViewDegrees,
  });

  if (state.commitTimer !== undefined) {
    clearTimeout(state.commitTimer);
  }

  state.commitTimer = setTimeout(() => {
    state.commitTimer = undefined;
    writeViewPosition(state.pending);
  }, EXPLORER_COMMIT_MILLISECONDS);
}
