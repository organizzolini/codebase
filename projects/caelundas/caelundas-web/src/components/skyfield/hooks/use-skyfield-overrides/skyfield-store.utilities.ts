import {
  SKYFIELD_DIGNITY_STYLES,
  SKYFIELD_SYNODIC_STYLES,
} from "../../components/layout-skyfield/layout-skyfield.constants";
import { SKYFIELD_BODY_EMOJIS } from "../../components/skyfield-canvas/skyfield-canvas.constants";
import {
  EMPTY_SKYFIELD_DETAILS,
  EMPTY_SKYFIELD_EVENTS,
  SKYFIELD_DETAILS_STORE,
} from "../use-skyfield/skyfield.constants";

import {
  clampCardPosition,
  wrapLongitude,
} from "./skyfield-geometry.utilities";

import type { CalendarEventRecord } from "../../../calendar-frame/events-api.types";
import type {
  SkyfieldDrawn,
  SkyfieldProjected,
} from "../use-skyfield-camera/use-skyfield-camera.types";
import type {
  SkyfieldAlmanacSnapshot,
  SkyfieldBodyDetail,
  SkyfieldBodyEventDetail,
  SkyfieldBodyOutline,
  SkyfieldCameraGesture,
  SkyfieldCameraPose,
  SkyfieldConstellationDetail,
  SkyfieldDetailsSnapshot,
  SkyfieldEquatorialPoint,
  SkyfieldHoverCardTarget,
  SkyfieldHoverCardView,
} from "../use-skyfield/skyfield.types";

// 🌎 Public Functions

/** A star's position by Hipparcos number: constellation figures, named stars, then the drawn sky. */
export function findSkyfieldStar(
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

/** Builds structured display lines for a hovered body, star, or constellation. */
export function formatSkyfieldHoverCard(
  target: Readonly<SkyfieldHoverCardTarget>,
): SkyfieldHoverCardView | undefined {
  const position = clampCardPosition(target.x ?? 0, target.y ?? 0);

  if (target.body !== undefined) {
    return formatBodyCard(target.body, position);
  }

  if (target.star !== undefined) {
    return formatStarCard(target.star, position);
  }

  return target.constellation === undefined
    ? undefined
    : formatConstellationCard(target.constellation, position);
}

/** The camera's pose rounded for display, the same object until a rounded value changes. */
export function getDisplayedSkyfieldCameraPose():
  | SkyfieldCameraPose
  | undefined {
  const pose = SKYFIELD_DETAILS_STORE.cameraPose;
  const next = pose && {
    altitudeDegrees: Math.round(pose.altitudeDegrees),
    // Rounded before wrapping, which keeps one decimal and would round twice.
    longitudeDegrees: wrapLongitude(Math.round(pose.longitudeDegrees)),
    zoom: Math.round(pose.zoom * 100) / 100,
  };

  // Both are built in the same key order, so their text is their value.
  if (
    JSON.stringify(next) !==
    JSON.stringify(SKYFIELD_DETAILS_STORE.displayedCameraPose)
  ) {
    SKYFIELD_DETAILS_STORE.displayedCameraPose = next;
  }

  return SKYFIELD_DETAILS_STORE.displayedCameraPose;
}

/** Returns the static empty snapshot for server rendering. */
export function getEmptySkyfieldDetails(): SkyfieldDetailsSnapshot {
  return EMPTY_SKYFIELD_DETAILS;
}

/** Returns the static empty events array for server rendering. */
export function getEmptySkyfieldEvents(): readonly CalendarEventRecord[] {
  return EMPTY_SKYFIELD_EVENTS;
}

/** Returns the latest active almanac snapshot derived from `calendarEvents`. */
export function getSkyfieldAlmanac(): SkyfieldAlmanacSnapshot {
  return SKYFIELD_DETAILS_STORE.almanac;
}

/** Returns where the camera last was, if it has drawn. */
export function getSkyfieldCameraPose(): SkyfieldCameraPose | undefined {
  return SKYFIELD_DETAILS_STORE.cameraPose;
}

/** Returns the latest loaded skyfield bodies and constellations. */
export function getSkyfieldDetails(): SkyfieldDetailsSnapshot {
  return SKYFIELD_DETAILS_STORE.snapshot;
}

/** What the canvas draws, if anything. */
export function getSkyfieldDrawing(): SkyfieldDrawn | undefined {
  return SKYFIELD_DETAILS_STORE.drawing;
}

/** Returns the latest `calendarEvents` loaded for the Skyfield layout. */
export function getSkyfieldEvents(): readonly CalendarEventRecord[] {
  return SKYFIELD_DETAILS_STORE.events;
}

/** The mark the pointer brightens. */
export function getSkyfieldHighlight(): string | undefined {
  return SKYFIELD_DETAILS_STORE.highlight;
}

/** What the canvas last drew, for a pointer to read. */
export function getSkyfieldProjection(): SkyfieldProjected | undefined {
  return SKYFIELD_DETAILS_STORE.projection;
}

/** Notifies live camera subscribers immediately during continuous drag/wheel gestures. */
export function publishLiveSkyfieldCamera(
  pose: Readonly<SkyfieldCameraPose>,
  gesture?: SkyfieldCameraGesture,
): void {
  const copy = { ...pose };

  for (const listener of SKYFIELD_DETAILS_STORE.cameraListeners) {
    listener(copy, gesture);
  }
}

/** Stores the latest scanned almanac snapshot and notifies overlay subscribers. */
export function publishSkyfieldAlmanac(almanac: SkyfieldAlmanacSnapshot): void {
  if (SKYFIELD_DETAILS_STORE.almanac === almanac) {
    return;
  }

  SKYFIELD_DETAILS_STORE.almanac = almanac;

  for (const listener of SKYFIELD_DETAILS_STORE.almanacListeners) {
    listener();
  }
}

/** Records where the camera is; subscribers rerender only when the displayed pose changes. */
export function publishSkyfieldCameraPose(
  pose?: Readonly<SkyfieldCameraPose>,
): void {
  SKYFIELD_DETAILS_STORE.cameraPose = pose && { ...pose };

  for (const listener of SKYFIELD_DETAILS_STORE.cameraPoseListeners) {
    listener();
  }
}

/** Stores fresh skyfield bodies and constellations and notifies subscribers. */
export function publishSkyfieldDetails(
  snapshot: SkyfieldDetailsSnapshot,
): void {
  SKYFIELD_DETAILS_STORE.snapshot = snapshot;

  for (const listener of SKYFIELD_DETAILS_STORE.listeners) {
    listener();
  }
}

/** Hands the canvas a new drawing, or clears it. */
export function publishSkyfieldDrawing(drawing?: SkyfieldDrawn): void {
  SKYFIELD_DETAILS_STORE.drawing = drawing;

  for (const listener of SKYFIELD_DETAILS_STORE.drawingListeners) {
    listener();
  }
}

/** Stores fresh `calendarEvents` for Skyfield almanac overlays and notifies subscribers. */
export function publishSkyfieldEvents(
  events: readonly CalendarEventRecord[],
): void {
  if (SKYFIELD_DETAILS_STORE.events === events) {
    return;
  }

  SKYFIELD_DETAILS_STORE.events = events;

  for (const listener of SKYFIELD_DETAILS_STORE.eventListeners) {
    listener();
  }
}

/** Brightens a hovered mark, or none. */
export function publishSkyfieldHighlight(highlight?: string): void {
  if (SKYFIELD_DETAILS_STORE.highlight === highlight) {
    return;
  }

  SKYFIELD_DETAILS_STORE.highlight = highlight;

  for (const listener of SKYFIELD_DETAILS_STORE.highlightListeners) {
    listener();
  }
}

/** Records what the canvas drew, for a pointer to read. */
export function publishSkyfieldProjection(
  projection?: SkyfieldProjected,
): void {
  SKYFIELD_DETAILS_STORE.projection = projection;
}

/** Finds the dignity and the most momentary synodic stage among a body's active events. */
export function resolveSkyfieldOutline(
  events: readonly SkyfieldBodyEventDetail[],
): SkyfieldBodyOutline {
  const outline: SkyfieldBodyOutline = {};
  const stages = new Set<string | undefined>();

  for (const { kind, slug } of events) {
    const style = SKYFIELD_DIGNITY_STYLES[slug];

    if (kind === "synodic") {
      // A synodic slug is its stage, then the distinct phase beneath it.
      stages.add(slug.split("_")[0]);
    } else if (kind === "motion") {
      outline.hasMotion = true;
    } else if (kind === "dignity" && style !== undefined) {
      outline.dignity = { ...style, slug };
    }
  }

  for (const style of SKYFIELD_SYNODIC_STYLES) {
    if (stages.has(style.slug)) {
      outline.stage = style;
      break;
    }
  }

  return outline;
}

/** Subscribes to live skyfield camera preview updates. */
export function subscribeLiveSkyfieldCamera(
  listener: (pose: SkyfieldCameraPose, gesture?: SkyfieldCameraGesture) => void,
): () => void {
  return subscribeSet(SKYFIELD_DETAILS_STORE.cameraListeners, listener);
}

/** Subscribes to scanned almanac snapshot updates. */
export function subscribeSkyfieldAlmanac(listener: () => void): () => void {
  return subscribeSet(SKYFIELD_DETAILS_STORE.almanacListeners, listener);
}

/** Subscribes to camera poses, for `useSyncExternalStore` with the displayed one. */
export function subscribeSkyfieldCameraPose(listener: () => void): () => void {
  return subscribeSet(SKYFIELD_DETAILS_STORE.cameraPoseListeners, listener);
}

/** Subscribes to skyfield detail updates for `useSyncExternalStore`. */
export function subscribeSkyfieldDetails(listener: () => void): () => void {
  return subscribeSet(SKYFIELD_DETAILS_STORE.listeners, listener);
}

/** Subscribes to new drawings, for `useSyncExternalStore`. */
export function subscribeSkyfieldDrawing(listener: () => void): () => void {
  return subscribeSet(SKYFIELD_DETAILS_STORE.drawingListeners, listener);
}

/** Subscribes to `calendarEvents` updates for `useSyncExternalStore`. */
export function subscribeSkyfieldEvents(listener: () => void): () => void {
  return subscribeSet(SKYFIELD_DETAILS_STORE.eventListeners, listener);
}

/** Subscribes to the brightened mark, for `useSyncExternalStore`. */
export function subscribeSkyfieldHighlight(listener: () => void): () => void {
  return subscribeSet(SKYFIELD_DETAILS_STORE.highlightListeners, listener);
}

// 🔏 Private Functions

/** Formats a body hover card view, including active `calendarEvents` badges for that body. */
function formatBodyCard(
  body: Readonly<SkyfieldBodyDetail>,
  position: Readonly<{ left: number; top: number }>,
): SkyfieldHoverCardView {
  const activeEvents =
    body.events ?? SKYFIELD_DETAILS_STORE.almanac.bodyEvents.get(body.slug);
  const tags = (activeEvents ?? []).map((entry) => entry.name);
  const { dignity, stage } = resolveSkyfieldOutline(activeEvents ?? []);

  return {
    attributes: [
      ...(dignity === undefined
        ? []
        : [
            {
              color: dignity.color,
              text: `${dignity.name}: ${dignity.reason} ${body.signName}`,
            },
          ]),
      ...(stage === undefined
        ? []
        : [{ points: stage.points, text: `${stage.name}: ${stage.reason}` }]),
    ],
    footer: "Click to focus",
    glyph: SKYFIELD_BODY_EMOJIS[body.slug] ?? body.glyph,
    glyphColor: body.color,
    left: position.left,
    lineOne: `${body.signDegrees.toFixed(1)}° ${body.signName} · ${body.eclipticLongitudeDegrees.toFixed(1)}° ecl`,
    lineTwo: `RA ${body.rightAscensionHours.toFixed(2)}h · Dec ${formatSigned(body.declinationDegrees, 1)}°`,
    stars: [],
    tags,
    title: body.name,
    top: position.top,
  };
}

/** Formats a constellation hover card view. */
function formatConstellationCard(
  constellation: Readonly<SkyfieldConstellationDetail>,
  position: Readonly<{ left: number; top: number }>,
): SkyfieldHoverCardView {
  const { brightestMagnitude: bright, faintestMagnitude: faint } =
    constellation;
  const magnitudeSuffix =
    typeof bright === "number" && typeof faint === "number"
      ? ` · mag ${bright.toFixed(1)}–${faint.toFixed(1)}`
      : "";
  const stars = constellation.stars.map((entry) => ({
    ...entry,
    name: entry.name ?? undefined,
  }));

  return {
    attributes: [],
    footer: "Click to focus",
    left: position.left,
    lineOne: `${String(constellation.starCount)} stars · ${String(constellation.edgeCount)} edges${magnitudeSuffix}`,
    stars,
    tags: constellation.isZodiac
      ? [constellation.designation, "Zodiac"]
      : [constellation.designation],
    title: constellation.name,
    top: position.top,
  };
}

/** Formats a signed numeric string with fixed decimals. */
function formatSigned(value: number, digits: number): string {
  return `${value >= 0 ? "+" : ""}${value.toFixed(digits)}`;
}

/** Formats a catalog star hover card view with its proper name when it has one. */
function formatStarCard(
  star: NonNullable<SkyfieldHoverCardTarget["star"]>,
  position: Readonly<{ left: number; top: number }>,
): SkyfieldHoverCardView {
  const hipparcosLabel =
    star.hipparcosNumber > 0 ? `HIP ${String(star.hipparcosNumber)}` : "";
  const tags = [
    ...(typeof star.name === "string" && hipparcosLabel !== ""
      ? [hipparcosLabel]
      : []),
    ...(star.constellationName === undefined ? [] : [star.constellationName]),
  ];

  return {
    attributes: [],
    footer: "Click to focus",
    left: position.left,
    lineOne: `Magnitude ${star.magnitude.toFixed(2)} · B−V ${formatSigned(star.colorIndex, 2)}`,
    lineTwo: `RA ${star.rightAscensionHours.toFixed(2)}h · Dec ${formatSigned(star.declinationDegrees, 1)}°`,
    stars: [],
    tags,
    title: star.name ?? (hipparcosLabel || "Catalog star"),
    top: position.top,
  };
}

/** Adds a listener to a subscription set and returns an unsubscribe callback. */
function subscribeSet<T>(set: Set<T>, listener: T): () => void {
  set.add(listener);

  return () => {
    set.delete(listener);
  };
}
