import { useEffect, useMemo, useState, useSyncExternalStore } from "react";

import { findEventPage } from "../../../../../../../../events-api.utilities";
import { SKYFIELD_BODY_EMOJIS } from "../../../../../../hooks/use-skyfield-camera/use-skyfield-camera.constants";
import { clampCardPosition } from "../../../../../../hooks/use-skyfield-overrides/skyfield-geometry.utilities";
import {
  getEmptySkyfieldEvents,
  getSkyfieldEvents,
  subscribeSkyfieldEvents,
} from "../../../../../../hooks/use-skyfield-overrides/skyfield-store.utilities";
import { SKYFIELD_BODIES } from "../../../../../../hooks/use-skyfield/skyfield.constants";

import {
  DAY_ASPECT_EVENTS_CACHE,
  FAILED_DAY_READS,
  FAILED_DAY_RETRY_MILLISECONDS,
  IN_FLIGHT_DAY_READS,
  MAXIMUM_CACHED_ASPECT_DAYS,
} from "./use-skyfield-aspect-event.constants";

import type { CalendarEventRecord } from "../../../../../../../../events-api.types";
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
  const loadedEvents = useSyncExternalStore(
    subscribeSkyfieldEvents,
    getSkyfieldEvents,
    getEmptySkyfieldEvents,
  );
  const [loadedDay, setLoadedDay] = useState<string | undefined>(() =>
    DAY_ASPECT_EVENTS_CACHE.has(day) ? day : undefined,
  );

  // 🏗 Setup
  const matchedFromStore = useMemo(
    () =>
      aspect === undefined
        ? undefined
        : matchAspectEvent(loadedEvents, aspect, activeTimeMs),
    [activeTimeMs, aspect, loadedEvents],
  );
  const event = useMemo(
    () =>
      aspect === undefined
        ? undefined
        : (matchedFromStore ??
          matchAspectEvent(
            loadedDay === day ? (DAY_ASPECT_EVENTS_CACHE.get(day) ?? []) : [],
            aspect,
            activeTimeMs,
          ) ??
          buildFallbackAspectEvent(aspect, activeTimeMs, timeZone)),
    [activeTimeMs, aspect, day, loadedDay, matchedFromStore, timeZone],
  );
  const position = clampCardPosition(x, y);

  // 💪 Handlers

  // ♻️ Lifecycle
  useEffect(() => {
    let cancelled = false;

    if (
      aspect !== undefined &&
      matchedFromStore === undefined &&
      !DAY_ASPECT_EVENTS_CACHE.has(day) &&
      !isDayInRetryCooldown(day)
    ) {
      void readDayAspectEvents(day).then((ok) => {
        if (!cancelled && ok) {
          setLoadedDay(day);
        }
      });
    }

    return () => {
      cancelled = true;
    };
  }, [aspect, day, loadedDay, matchedFromStore]);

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
    color: null,
    durationMinutes: 0,
    end: instant,
    id: `skyfield-aspect:${aspect.aspectSlug}:${aspect.bodyASlug}:${aspect.bodyBSlug}`,
    name: `${symbols} ${note}`.trim(),
    note,
    start: instant,
    tags: [],
    timezone: timeZone,
  };
}

/** Distance in milliseconds from `timeMs` to `[start, end]`, or 0 when inside the window. */
function distanceToWindow(
  event: Readonly<CalendarEventRecord>,
  timeMs: number,
): number {
  const start = event.start?.getTime() ?? -Infinity;
  const end = event.end?.getTime() ?? Infinity;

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

/** Whether a tag list includes any `aspect_` or `eclipse_` tag. */
function hasAspectOrEclipseTag(tags: readonly { path: string }[]): boolean {
  for (const tag of tags) {
    if (tag.path.startsWith("aspect_") || tag.path.startsWith("eclipse_")) {
      return true;
    }
  }

  return false;
}

/** Collects body slugs and whether the hovered aspect/compound/eclipse tag is present. */
function inspectEventTags(
  tags: readonly { name: string; path: string }[],
  aspect: Readonly<SkyfieldHoveredAspect>,
): { bodies: Set<string>; matchesTarget: boolean } {
  const bodies = new Set<string>();
  const targetSlug = aspect.compoundSlug ?? aspect.aspectSlug;
  let matchesTarget = false;

  for (const tag of tags) {
    const slug = tag.name
      .trim()
      .toLowerCase()
      .replaceAll(/[\s-]+/gu, "_");

    if (tag.path.startsWith("body_")) {
      bodies.add(slug);
    } else if (
      (tag.path.startsWith("aspect_") || tag.path.startsWith("eclipse_")) &&
      (slug === targetSlug || tag.path.includes(targetSlug))
    ) {
      matchesTarget = true;
    }
  }

  return { bodies, matchesTarget };
}

/** Whether a day fetch recently errored and is still within retry cooldown. */
function isDayInRetryCooldown(day: string): boolean {
  const failedAt = FAILED_DAY_READS.get(day);

  return (
    failedAt !== undefined &&
    Date.now() - failedAt < FAILED_DAY_RETRY_MILLISECONDS
  );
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

/** Fetches and LRU-caches aspect & eclipse events intersecting one calendar day via `calendarEvents`. */
async function readDayAspectEvents(day: string): Promise<boolean> {
  const pending = IN_FLIGHT_DAY_READS.get(day);

  if (pending !== undefined) {
    await pending;

    return DAY_ASPECT_EVENTS_CACHE.has(day);
  }

  const request = (async (): Promise<CalendarEventRecord[]> => {
    try {
      const { events } = await findEventPage({
        days: [day, day],
        page: { limit: 500, page: 1 },
      });
      const records = events.filter((item) => hasAspectOrEclipseTag(item.tags));

      FAILED_DAY_READS.delete(day);
      storeDayCacheEntry(day, records);

      return records;
    } catch {
      FAILED_DAY_READS.set(day, Date.now());

      return [];
    } finally {
      IN_FLIGHT_DAY_READS.delete(day);
    }
  })();

  IN_FLIGHT_DAY_READS.set(day, request);
  await request;

  return DAY_ASPECT_EVENTS_CACHE.has(day);
}

/** Evaluates whether a candidate event matches the hovered bodies and aspect/eclipse, returning its score. */
function scoreAspectEvent(
  candidate: Readonly<CalendarEventRecord>,
  aspect: Readonly<SkyfieldHoveredAspect>,
  activeTimeMs: number,
): number {
  const { bodies, matchesTarget } = inspectEventTags(candidate.tags, aspect);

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

/** Writes one day's events into the bounded LRU cache. */
function storeDayCacheEntry(day: string, records: CalendarEventRecord[]): void {
  if (DAY_ASPECT_EVENTS_CACHE.size >= MAXIMUM_CACHED_ASPECT_DAYS) {
    const oldest = DAY_ASPECT_EVENTS_CACHE.keys().next().value;

    if (oldest !== undefined) {
      DAY_ASPECT_EVENTS_CACHE.delete(oldest);
    }
  }

  DAY_ASPECT_EVENTS_CACHE.set(day, records);
}
