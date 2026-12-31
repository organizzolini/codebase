import {
  EMPTY_SKYFIELD_DETAILS,
  EMPTY_SKYFIELD_EVENTS,
  SKYFIELD_DETAILS_STORE,
} from "../use-skyfield/skyfield.constants";

import type { CalendarEventRecord } from "../../../calendar-frame/events-api.types";
import type {
  SkyfieldDrawn,
  SkyfieldProjected,
} from "../use-skyfield-camera/use-skyfield-camera.types";
import type {
  SkyfieldAlmanacSnapshot,
  SkyfieldCameraGesture,
  SkyfieldCameraPose,
  SkyfieldDetailsSnapshot,
  SkyfieldDrawnPose,
  SkyfieldEquatorialPoint,
} from "../use-skyfield/skyfield.types";
import type { UseSkyfieldStoreResult } from "./use-skyfield-store.types";

// 🧩 Hook

/**
 * Reads, publishes and subscribes to what the skyfield's parts share.
 */
export function useSkyfieldStore(): UseSkyfieldStoreResult {
  // 🪝 Hooks

  // 🏗 Setup

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return {
    findSkyfieldStar,
    getEmptySkyfieldDetails,
    getEmptySkyfieldEvents,
    getSkyfieldAlmanac,
    getSkyfieldCameraPose,
    getSkyfieldDetails,
    getSkyfieldDrawing,
    getSkyfieldEvents,
    getSkyfieldHighlight,
    getSkyfieldProjection,
    publishLiveSkyfieldCamera,
    publishSkyfieldAlmanac,
    publishSkyfieldCameraPose,
    publishSkyfieldDetails,
    publishSkyfieldDrawing,
    publishSkyfieldEvents,
    publishSkyfieldHighlight,
    publishSkyfieldProjection,
    subscribeLiveSkyfieldCamera,
    subscribeSkyfieldAlmanac,
    subscribeSkyfieldCameraPose,
    subscribeSkyfieldDetails,
    subscribeSkyfieldDrawing,
    subscribeSkyfieldEvents,
    subscribeSkyfieldHighlight,
  };
}

// 🔏 Private Functions

/** A star's position by Hipparcos number: constellation figures, named stars, then the drawn sky. */
function findSkyfieldStar(
  hipparcosNumber: number,
): SkyfieldEquatorialPoint | undefined {
  const { constellations, namedStars } = SKYFIELD_DETAILS_STORE.snapshot;

  for (const { stars } of [...constellations, { stars: namedStars }]) {
    const star = stars.find(
      (entry) => entry.hipparcosNumber === hipparcosNumber,
    );

    if (star !== undefined) {
      return star;
    }
  }

  return SKYFIELD_DETAILS_STORE.drawing?.scene.sky.stars.find(
    (entry) => entry.hipparcosNumber === hipparcosNumber,
  );
}

/** Returns the static empty snapshot for server rendering. */
function getEmptySkyfieldDetails(): SkyfieldDetailsSnapshot {
  return EMPTY_SKYFIELD_DETAILS;
}

/** Returns the static empty events array for server rendering. */
function getEmptySkyfieldEvents(): readonly CalendarEventRecord[] {
  return EMPTY_SKYFIELD_EVENTS;
}

/** Returns the latest active almanac snapshot derived from `calendarEvents`. */
function getSkyfieldAlmanac(): SkyfieldAlmanacSnapshot {
  return SKYFIELD_DETAILS_STORE.almanac;
}

/** Returns where the camera last was, if it has drawn. */
function getSkyfieldCameraPose(): SkyfieldDrawnPose | undefined {
  return SKYFIELD_DETAILS_STORE.cameraPose;
}

/** Returns the latest loaded skyfield bodies and constellations. */
function getSkyfieldDetails(): SkyfieldDetailsSnapshot {
  return SKYFIELD_DETAILS_STORE.snapshot;
}

/** What the canvas draws, if anything. */
function getSkyfieldDrawing(): SkyfieldDrawn | undefined {
  return SKYFIELD_DETAILS_STORE.drawing;
}

/** Returns the latest `calendarEvents` loaded for the Skyfield layout. */
function getSkyfieldEvents(): readonly CalendarEventRecord[] {
  return SKYFIELD_DETAILS_STORE.events;
}

/** The mark the pointer brightens. */
function getSkyfieldHighlight(): string | undefined {
  return SKYFIELD_DETAILS_STORE.highlight;
}

/** What the canvas last drew, for a pointer to read. */
function getSkyfieldProjection(): SkyfieldProjected | undefined {
  return SKYFIELD_DETAILS_STORE.projection;
}

/** Notifies live camera subscribers immediately during continuous drag/wheel gestures. */
function publishLiveSkyfieldCamera(
  pose: Readonly<SkyfieldCameraPose>,
  gesture?: SkyfieldCameraGesture,
): void {
  const copy = { ...pose };

  for (const listener of SKYFIELD_DETAILS_STORE.cameraListeners) {
    listener(copy, gesture);
  }
}

/** Stores the latest scanned almanac snapshot and notifies overlay subscribers. */
function publishSkyfieldAlmanac(almanac: SkyfieldAlmanacSnapshot): void {
  if (SKYFIELD_DETAILS_STORE.almanac === almanac) {
    return;
  }

  SKYFIELD_DETAILS_STORE.almanac = almanac;

  for (const listener of SKYFIELD_DETAILS_STORE.almanacListeners) {
    listener();
  }
}

/** Records where the camera is; subscribers rerender only when the displayed pose changes. */
function publishSkyfieldCameraPose(pose?: Readonly<SkyfieldDrawnPose>): void {
  SKYFIELD_DETAILS_STORE.cameraPose = pose && { ...pose };

  for (const listener of SKYFIELD_DETAILS_STORE.cameraPoseListeners) {
    listener();
  }
}

/** Stores fresh skyfield bodies and constellations and notifies subscribers. */
function publishSkyfieldDetails(snapshot: SkyfieldDetailsSnapshot): void {
  SKYFIELD_DETAILS_STORE.snapshot = snapshot;

  for (const listener of SKYFIELD_DETAILS_STORE.listeners) {
    listener();
  }
}

/** Hands the canvas a new drawing, or clears it. */
function publishSkyfieldDrawing(drawing?: SkyfieldDrawn): void {
  SKYFIELD_DETAILS_STORE.drawing = drawing;

  for (const listener of SKYFIELD_DETAILS_STORE.drawingListeners) {
    listener();
  }
}

/** Stores fresh `calendarEvents` for Skyfield almanac overlays and notifies subscribers. */
function publishSkyfieldEvents(events: readonly CalendarEventRecord[]): void {
  if (SKYFIELD_DETAILS_STORE.events === events) {
    return;
  }

  SKYFIELD_DETAILS_STORE.events = events;

  for (const listener of SKYFIELD_DETAILS_STORE.eventListeners) {
    listener();
  }
}

/** Brightens a hovered mark, or none. */
function publishSkyfieldHighlight(highlight?: string): void {
  if (SKYFIELD_DETAILS_STORE.highlight === highlight) {
    return;
  }

  SKYFIELD_DETAILS_STORE.highlight = highlight;

  for (const listener of SKYFIELD_DETAILS_STORE.highlightListeners) {
    listener();
  }
}

/** Records what the canvas drew, for a pointer to read. */
function publishSkyfieldProjection(projection?: SkyfieldProjected): void {
  SKYFIELD_DETAILS_STORE.projection = projection;
}

/** Subscribes to live skyfield camera preview updates. */
function subscribeLiveSkyfieldCamera(
  listener: (pose: SkyfieldCameraPose, gesture?: SkyfieldCameraGesture) => void,
): () => void {
  return subscribeSet(SKYFIELD_DETAILS_STORE.cameraListeners, listener);
}

/** Adds a listener to a subscription set and returns an unsubscribe callback. */
function subscribeSet<T>(set: Set<T>, listener: T): () => void {
  set.add(listener);

  return () => {
    set.delete(listener);
  };
}

/** Subscribes to scanned almanac snapshot updates. */
function subscribeSkyfieldAlmanac(listener: () => void): () => void {
  return subscribeSet(SKYFIELD_DETAILS_STORE.almanacListeners, listener);
}

/** Subscribes to camera poses, for `useSyncExternalStore` with the displayed one. */
function subscribeSkyfieldCameraPose(listener: () => void): () => void {
  return subscribeSet(SKYFIELD_DETAILS_STORE.cameraPoseListeners, listener);
}

/** Subscribes to skyfield detail updates for `useSyncExternalStore`. */
function subscribeSkyfieldDetails(listener: () => void): () => void {
  return subscribeSet(SKYFIELD_DETAILS_STORE.listeners, listener);
}

/** Subscribes to new drawings, for `useSyncExternalStore`. */
function subscribeSkyfieldDrawing(listener: () => void): () => void {
  return subscribeSet(SKYFIELD_DETAILS_STORE.drawingListeners, listener);
}

/** Subscribes to `calendarEvents` updates for `useSyncExternalStore`. */
function subscribeSkyfieldEvents(listener: () => void): () => void {
  return subscribeSet(SKYFIELD_DETAILS_STORE.eventListeners, listener);
}

/** Subscribes to the brightened mark, for `useSyncExternalStore`. */
function subscribeSkyfieldHighlight(listener: () => void): () => void {
  return subscribeSet(SKYFIELD_DETAILS_STORE.highlightListeners, listener);
}
