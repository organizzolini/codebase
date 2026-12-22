import type { PointerEvent } from "react";

// 🏷️ Types

/** Touch handlers, each returning whether the pinch took the event. */
export interface UseSkyfieldPinchResult {
  /** Forgets a finger, writing the zoom when it ends the pinch. */
  lift: (event: PointerEvent<HTMLDivElement>, writeZoom: () => void) => boolean;
  /** Follows a finger, zooming when it is one of the two pinching. */
  move: (
    event: PointerEvent<HTMLDivElement>,
    zoomTo: (fieldOfViewDegrees: number) => void,
  ) => boolean;
  /** Notes a finger, starting a pinch when it is the second down. */
  press: (
    event: PointerEvent<HTMLDivElement>,
    readFieldOfView: () => number,
  ) => boolean;
}
