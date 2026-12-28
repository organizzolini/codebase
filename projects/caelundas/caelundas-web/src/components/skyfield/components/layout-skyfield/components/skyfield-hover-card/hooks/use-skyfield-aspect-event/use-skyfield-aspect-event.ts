import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useSyncExternalStore } from "react";

import { calendarEventsOptions } from "../../../../../../../calendar-frame/events-api.utilities";
import { toCalendarEventsInput } from "../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/calendar-events-api.utilities";
import { useSkyfieldGeometry } from "../../../../../../hooks/use-skyfield-overrides/hooks/use-skyfield-geometry/use-skyfield-geometry";
import { useSkyfieldStore } from "../../../../../../hooks/use-skyfield-store/use-skyfield-store";
import { SKYFIELD_BODIES } from "../../../../../../hooks/use-skyfield/skyfield.constants";
import { SKYFIELD_BODY_EMOJIS } from "../../../../../skyfield-canvas/skyfield-canvas.constants";

import {
  ASPECT_OR_ECLIPSE_KEY,
  FAILED_DAY_RETRY_MILLISECONDS,
} from "./use-skyfield-aspect-event.constants";

import type {
  CalendarEventRecord,
  CalendarEventsRead,
} from "../../../../../../../calendar-frame/events-api.types";
import type { SkyfieldHoveredAspect } from "../../../../hooks/use-skyfield-explorer/use-skyfield-explorer.types";
import type {
  UseSkyfieldAspectEventParameters,
  UseSkyfieldAspectEventResult,
} from "./use-skyfield-aspect-event.types";

// 🧩 Hook

/**
 * Resolves a hovered skyfield aspect or eclipse chord to its real `calendarEvents` record.
 */
export function useSkyfieldAspectEvent(
  parameters: Readonly<UseSkyfieldAspectEventParameters>,
): UseSkyfieldAspectEventResult {
  const { aspect, timeMs, timeZone = "UTC", x = 0, y = 0 } = parameters;
  const activeTimeMs = readActiveTimeMs(timeMs);
  const day = formatCalendarDay(activeTimeMs, timeZone);

  // 🪝 Hooks
  const client = useQueryClient();
  const { clampCardPosition } = useSkyfieldGeometry();
  const { getEmptySkyfieldEvents, getSkyfieldEvents, subscribeSkyfieldEvents } =
    useSkyfieldStore();
  const loadedEvents = useSyncExternalStore(
    subscribeSkyfieldEvents,
    getSkyfieldEvents,
    getEmptySkyfieldEvents,
  );

  // 🏗 Setup
  const matchedFromStore = useMemo(
    () =>
      aspect === undefined
        ? undefined
        : matchAspectEvent(loadedEvents, aspect, activeTimeMs),
    [activeTimeMs, aspect, loadedEvents],
  );
  const dayOptions = calendarEventsOptions(
    toCalendarEventsInput({
      days: [day, day],
      page: { page: 1, size: 500 },
    }),
  );
  const failedAt = client.getQueryState(dayOptions.queryKey)?.errorUpdatedAt;
  const { data: dayEvents } = useQuery({
    ...dayOptions,
    // A day that just failed is left alone, so hovering does not flood the API.
    enabled:
      aspect !== undefined &&
      matchedFromStore === undefined &&
      Date.now() - (failedAt ?? 0) >= FAILED_DAY_RETRY_MILLISECONDS,
    // A failure renders again, which turns the read off until the wait is over.
    notifyOnChangeProps: ["data", "error"],
    select: selectAspectEvents,
  });
  const event = useMemo(
    () =>
      aspect === undefined
        ? undefined
        : (matchedFromStore ??
          matchAspectEvent(dayEvents ?? [], aspect, activeTimeMs) ??
          buildFallbackAspectEvent(aspect, activeTimeMs, timeZone)),
    [activeTimeMs, aspect, dayEvents, matchedFromStore, timeZone],
  );
  const position = clampCardPosition(x, y);

  // 💪 Handlers

  // ♻️ Lifecycle

  // 🎁 Result
  return { event, position };
}

// 🔏 Private Functions

/** Builds a synthetic calendar event record while the day's events load or when outside the dataset. */
function buildFallbackAspectEvent(
  aspect: Readonly<SkyfieldHoveredAspect>,
  activeTimeMs: number,
  timeZone: string,
): CalendarEventRecord {
  const bodyA = readBodyInfo(aspect.bodyASlug);
  const bodyB = readBodyInfo(aspect.bodyBSlug);
  const note = `${bodyA.name} ${aspect.aspectName.toLowerCase()} ${bodyB.name}`;
  const symbols = `${bodyA.glyph}${aspect.aspectGlyph}${bodyB.glyph}`;
  const instant = new Date(activeTimeMs);

  return {
    attributes: [],
    color: null,
    durationMinutes: 0,
    end: instant,
    id: `skyfield-aspect:${aspect.aspectSlug}:${aspect.bodyASlug}:${aspect.bodyBSlug}`,
    name: `${symbols} ${note}`.trim(),
    note,
    start: instant,
    timezone: timeZone,
  };
}

/** Distance in milliseconds from `timeMs` to `[start, end]`, or 0 when inside the window. */
function distanceToWindow(
  event: Readonly<CalendarEventRecord>,
  timeMs: number,
): number {
  const start = event.start.getTime();
  const end = event.end.getTime();

  if (timeMs < start) {
    return start - timeMs;
  }

  return timeMs > end ? timeMs - end : 0;
}

/** Formats `timeMs` as `YYYY-MM-DD` in `timeZone`, falling back to UTC on invalid zones. */
function formatCalendarDay(timeMs: number, timeZone: string): string {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      day: "2-digit",
      month: "2-digit",
      timeZone,
      year: "numeric",
    }).format(new Date(timeMs));
  } catch {
    return new Date(timeMs).toISOString().slice(0, 10);
  }
}

/** Whether an attribute list includes any aspect or eclipse attribute. */
function hasAspectOrEclipseAttribute(
  attributes: readonly { path: string }[],
): boolean {
  for (const attribute of attributes) {
    if (ASPECT_OR_ECLIPSE_KEY.test(attribute.path)) {
      return true;
    }
  }

  return false;
}

/** Collects body slugs and whether the hovered aspect/compound/eclipse attribute is present. */
function inspectEventAttributes(
  attributes: readonly { name: string; path: string }[],
  aspect: Readonly<SkyfieldHoveredAspect>,
): { bodies: Set<string>; matchesTarget: boolean } {
  const bodies = new Set<string>();
  const targetSlug = aspect.compoundSlug ?? aspect.aspectSlug;
  let matchesTarget = false;

  for (const attribute of attributes) {
    const slug = attribute.name
      .trim()
      .toLowerCase()
      .replaceAll(/[\s-]+/gu, "_");

    if (attribute.path.startsWith("body_")) {
      bodies.add(slug);
    } else if (
      ASPECT_OR_ECLIPSE_KEY.test(attribute.path) &&
      (slug === targetSlug || attribute.path.includes(targetSlug))
    ) {
      matchesTarget = true;
    }
  }

  return { bodies, matchesTarget };
}

/** Picks the best matching database aspect or eclipse event active at `activeTimeMs`. */
function matchAspectEvent(
  events: readonly CalendarEventRecord[],
  aspect: Readonly<SkyfieldHoveredAspect>,
  activeTimeMs: number,
): CalendarEventRecord | undefined {
  let best: CalendarEventRecord | undefined;
  let bestScore = Number.POSITIVE_INFINITY;

  for (const candidate of events) {
    if (aspect.eventId !== undefined && candidate.id === aspect.eventId) {
      return candidate;
    }

    const score = scoreAspectEvent(candidate, aspect, activeTimeMs);

    if (score < bestScore) {
      bestScore = score;
      best = candidate;
    }
  }

  return best;
}

/** Returns the positive timestamp if valid, otherwise `Date.now()`. */
function readActiveTimeMs(timeMs: number | undefined): number {
  return timeMs !== undefined && timeMs > 0 ? timeMs : Date.now();
}

/** Looks up display name and canonical symbol for a skyfield body slug. */
function readBodyInfo(slug: string): { glyph: string; name: string } {
  for (const entry of SKYFIELD_BODIES) {
    if (entry.slug === slug) {
      return {
        glyph: SKYFIELD_BODY_EMOJIS[slug] ?? entry.glyph,
        name: entry.name,
      };
    }
  }

  return { glyph: "", name: slug };
}

/** Evaluates whether a candidate event matches the hovered bodies and aspect/eclipse, returning its score. */
function scoreAspectEvent(
  candidate: Readonly<CalendarEventRecord>,
  aspect: Readonly<SkyfieldHoveredAspect>,
  activeTimeMs: number,
): number {
  const { bodies, matchesTarget } = inspectEventAttributes(
    candidate.attributes,
    aspect,
  );

  if (!matchesTarget) {
    return Number.POSITIVE_INFINITY;
  }

  const hasBodies =
    bodies.has(aspect.bodyASlug) && bodies.has(aspect.bodyBSlug);

  if (
    !hasBodies &&
    aspect.aspectSlug !== "solar" &&
    aspect.aspectSlug !== "lunar"
  ) {
    return Number.POSITIVE_INFINITY;
  }

  return (
    distanceToWindow(candidate, activeTimeMs) +
    (bodies.size === 2 ? 0 : 1_000_000)
  );
}

/** Keeps a day's aspect and eclipse events. */
function selectAspectEvents({
  eventPage,
}: CalendarEventsRead): CalendarEventRecord[] {
  return (
    eventPage?.events.filter((item) =>
      hasAspectOrEclipseAttribute(item.attributes),
    ) ?? []
  );
}
