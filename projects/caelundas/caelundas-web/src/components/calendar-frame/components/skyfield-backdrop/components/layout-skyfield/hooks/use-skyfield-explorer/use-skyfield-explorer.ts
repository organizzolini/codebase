import { useEffect, useMemo, useRef as useReference, useState } from "react";

import {
  CENTER_ALTITUDE_OFFSET_DEGREES,
  MAXIMUM_ALTITUDE_OFFSET_DEGREES,
  MAXIMUM_FIELD_OF_VIEW_DEGREES,
  MINIMUM_ALTITUDE_OFFSET_DEGREES,
  MINIMUM_FIELD_OF_VIEW_DEGREES,
} from "../../../../../../../query-bar/components/skyfield-strips/hooks/use-skyfield-strips/use-skyfield-strips.constants";
import { useSkyfieldControls } from "../../../../../../../query-bar/hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-controls/use-skyfield-controls";
import { useSkyfieldSettings } from "../../../../../../../query-bar/hooks/use-display-strip/hooks/use-display-sky/hooks/use-skyfield-settings/use-skyfield-settings";
import {
  clampNumber,
  computeFocusTarget,
  publishLiveSkyfieldCamera,
  roundAngle,
  wrapLongitude,
} from "../../../../hooks/use-skyfield/skyfield-details.utilities";
import { DEFAULT_OPTIONS } from "../../../../hooks/use-skyfield/skyfield.constants";

import { useSkyfieldHover } from "./hooks/use-skyfield-hover/use-skyfield-hover";
import {
  EXPLORER_COMMIT_MILLISECONDS,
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
  const { change, settings } = useSkyfieldSettings();
  const controls = useSkyfieldControls();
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
        change,
        controls,
        hover,
        setDragging,
        state: stateReference.current,
        surfaceReference,
      }),
    [change, controls, hover],
  );

  // 💪 Handlers

  // ♻️ Lifecycle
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
        change,
        controls,
        hover,
        state: stateReference.current,
        surface,
      });
    };

    surface?.addEventListener("wheel", listener, { passive: false });

    return () => {
      surface?.removeEventListener("wheel", listener);
    };
  }, [
    change,
    controls,
    hover,
    settings.bottomAltitudeDegrees,
    settings.longitudeDegrees,
    settings.verticalFieldOfViewDegrees,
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

/** Writes the view position to the URL search parameters. */
function commitViewPosition(
  position: Readonly<SkyfieldViewPosition>,
  change: ReturnType<typeof useSkyfieldSettings>["change"],
  controls: ReturnType<typeof useSkyfieldControls>,
): void {
  change({
    ...controls.toSkyParameterChange(
      "skyfield.altBottom",
      position.bottomAltitudeDegrees,
    ),
    ...controls.toSkyParameterChange("skyfield.lon", position.longitudeDegrees),
    ...controls.toSkyParameterChange(
      "skyfield.vFov",
      position.verticalFieldOfViewDegrees,
    ),
  });
}

/** Computes a panned skyfield camera position from pixel deltas. */
function computePanPosition(
  current: Readonly<SkyfieldViewPosition>,
  delta: Readonly<{ deltaX: number; deltaY: number }>,
  surface: HTMLDivElement | null,
): SkyfieldViewPosition {
  const height = Math.max(1, surface?.clientHeight ?? 800);
  const degreesPerPixel = current.verticalFieldOfViewDegrees / height;

  return {
    bottomAltitudeDegrees: clampNumber(
      roundAngle(
        current.bottomAltitudeDegrees + delta.deltaY * degreesPerPixel,
      ),
      MINIMUM_ALTITUDE_OFFSET_DEGREES,
      MAXIMUM_ALTITUDE_OFFSET_DEGREES,
    ),
    longitudeDegrees: wrapLongitude(
      current.longitudeDegrees + delta.deltaX * degreesPerPixel,
    ),
    verticalFieldOfViewDegrees: current.verticalFieldOfViewDegrees,
  };
}

/** Builds pointer down, move, and up/cancel handlers for the skyfield surface. */
function createPointerHandlers(
  context: Readonly<{
    change: ReturnType<typeof useSkyfieldSettings>["change"];
    controls: ReturnType<typeof useSkyfieldControls>;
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
  }>,
): {
  endDrag: (event: PointerEvent<HTMLDivElement>) => void;
  onPointerDown: (event: PointerEvent<HTMLDivElement>) => void;
  onPointerMove: (event: PointerEvent<HTMLDivElement>) => void;
} {
  const { change, controls, hover, setDragging, state, surfaceReference } =
    context;

  return {
    endDrag: (event) => {
      finishPointerDrag(event, { change, controls, hover, setDragging, state });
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
        change,
        controls,
        hover,
        state,
        surface: surfaceReference.current,
      });
    },
  };
}

/** Completes a pointer drag or triggers click-to-focus on a celestial body. */
function finishPointerDrag(
  event: PointerEvent<HTMLDivElement>,
  context: Readonly<{
    change: ReturnType<typeof useSkyfieldSettings>["change"];
    controls: ReturnType<typeof useSkyfieldControls>;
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
  }>,
): void {
  const { change, controls, hover, setDragging, state } = context;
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

      commitViewPosition(
        {
          bottomAltitudeDegrees: focus.altBottom,
          longitudeDegrees: focus.lon,
          verticalFieldOfViewDegrees: focus.vFov,
        },
        change,
        controls,
      );
    }
  }

  if (state.commitTimer !== undefined) {
    clearTimeout(state.commitTimer);
    state.commitTimer = undefined;
    commitViewPosition(state.pending, change, controls);
  }
}

/** Handles pointer movement for dragging or hover hit-testing. */
function handlePointerMove(
  event: PointerEvent<HTMLDivElement>,
  context: Readonly<{
    change: ReturnType<typeof useSkyfieldSettings>["change"];
    controls: ReturnType<typeof useSkyfieldControls>;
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
  }>,
): void {
  const { change, controls, hover, state, surface } = context;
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
      computePanPosition(state.pending, { deltaX, deltaY }, surface),
      { change, controls, state },
    );
  }
}

/** Handles wheel/pinch zoom and two-finger wheel panning. */
function handleWheelGesture(
  event: WheelEvent,
  context: Readonly<{
    change: ReturnType<typeof useSkyfieldSettings>["change"];
    controls: ReturnType<typeof useSkyfieldControls>;
    hover: ReturnType<typeof useSkyfieldHover>;
    state: {
      commitTimer: ReturnType<typeof setTimeout> | undefined;
      pending: SkyfieldViewPosition;
    };
    surface: HTMLDivElement | null;
  }>,
): void {
  const { change, controls, hover, state, surface } = context;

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
      { change, controls, state },
    );

    return;
  }

  schedulePreview(
    computePanPosition(
      state.pending,
      { deltaX: -event.deltaX, deltaY: -event.deltaY },
      surface,
    ),
    { change, controls, state },
  );
}

/** Publishes a 60fps live camera preview and schedules a debounced URL commit. */
function schedulePreview(
  position: Readonly<SkyfieldViewPosition>,
  context: Readonly<{
    change: ReturnType<typeof useSkyfieldSettings>["change"];
    controls: ReturnType<typeof useSkyfieldControls>;
    state: {
      commitTimer: ReturnType<typeof setTimeout> | undefined;
      pending: SkyfieldViewPosition;
    };
  }>,
): void {
  const { change, controls, state } = context;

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
    commitViewPosition(state.pending, change, controls);
  }, EXPLORER_COMMIT_MILLISECONDS);
}
