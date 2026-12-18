import { useEffect, useState } from "react";

import { EventsDocument } from "../../../../../../../../graphql/generated/operations";
import {
  queryApi,
  toEventRecord,
  withDateRule,
} from "../../../../../../../layout-groups-provider/hooks/use-group-levels/events-api.utilities";
import { SKYFIELD_BODIES } from "../../../../../../hooks/use-skyfield/skyfield.constants";

import {
  DAY_ASPECT_EVENTS_CACHE,
  IN_FLIGHT_DAY_READS,
} from "./use-skyfield-aspect-event.constants";

import type { CalendarEventRecord } from "../../../../../../../layout-groups-provider/hooks/use-group-levels/events-api.types";
import type { SkyfieldHoveredAspect } from "../../../../hooks/use-skyfield-explorer/use-skyfield-explorer.types";
import type {
  UseSkyfieldAspectEventParameters,
  UseSkyfieldAspectEventResult,
} from "./use-skyfield-aspect-event.types";

// 🧩 Hook

/**
 * Resolves a hovered skyfield aspect line to its real calendar event record for the active day.
 */
export function useSkyfieldAspectEvent(
  parameters: Readonly<UseSkyfieldAspectEventParameters>,
): UseSkyfieldAspectEventResult {
  const { aspect, timeMs, timeZone = "UTC", x = 0, y = 0 } = parameters;
  const activeTimeMs = readActiveTimeMs(timeMs);
  const day = new Date(activeTimeMs).toISOString().slice(0, 10);

  // 🪝 Hooks
  const [loadedDay, setLoadedDay] = useState<string | undefined>(() =>
    DAY_ASPECT_EVENTS_CACHE.has(day) ? day : undefined,
  );

  // 🏗 Setup
  const event =
    aspect === undefined
      ? undefined
      : (matchAspectEvent(
          DAY_ASPECT_EVENTS_CACHE.get(day) ?? [],
          aspect,
          activeTimeMs,
        ) ?? buildFallbackAspectEvent(aspect, activeTimeMs, timeZone));
  const position = clampCardPosition(x, y);

  // 💪 Handlers

  // ♻️ Lifecycle
  useEffect(() => {
    let cancelled = false;

    if (aspect !== undefined && !DAY_ASPECT_EVENTS_CACHE.has(day)) {
      void readDayAspectEvents(day).then(() => {
        if (!cancelled) {
          setLoadedDay(day);
        }
      });
    }

    return () => {
      cancelled = true;
    };
  }, [aspect, day, loadedDay]);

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
    groups: [],
    id: `skyfield-aspect:${aspect.aspectSlug}:${aspect.bodyASlug}:${aspect.bodyBSlug}`,
    name: `${symbols} ${note}`.trim(),
    note,
    start: instant,
    tags: [],
    timezone: timeZone,
  };
}

/** Clamps a floating card's top-left corner inside the current viewport. */
function clampCardPosition(
  x: number,
  y: number,
): { left: number; top: number } {
  return {
    left: Math.min(x + 14, (globalThis.innerWidth || 1280) - 310),
    top: Math.min(y + 14, (globalThis.innerHeight || 800) - 220),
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

/** Whether a tag list includes any tag beneath the `Aspect` root. */
function hasAspectTag(tags: readonly { path: string }[]): boolean {
  for (const tag of tags) {
    if (tag.path.startsWith("Aspect /")) {
      return true;
    }
  }

  return false;
}

/** Collects body slugs and whether `aspectSlug` is present in an event's tags. */
function inspectEventTags(
  tags: readonly { name: string; path: string }[],
  aspectSlug: string,
): { bodies: Set<string>; matchesAspect: boolean } {
  const bodies = new Set<string>();
  let matchesAspect = false;

  for (const tag of tags) {
    const slug = tag.name
      .trim()
      .toLowerCase()
      .replaceAll(/[\s-]+/gu, "_");

    if (tag.path.startsWith("Body /")) {
      bodies.add(slug);
    } else if (tag.path.startsWith("Aspect /") && slug === aspectSlug) {
      matchesAspect = true;
    }
  }

  return { bodies, matchesAspect };
}

/** Picks the best matching database aspect event active at `activeTimeMs`. */
function matchAspectEvent(
  events: readonly CalendarEventRecord[],
  aspect: Readonly<SkyfieldHoveredAspect>,
  activeTimeMs: number,
): CalendarEventRecord | undefined {
  let best: CalendarEventRecord | undefined;
  let bestScore = Number.POSITIVE_INFINITY;

  for (const candidate of events) {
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

/** Looks up display name and glyph for a skyfield body slug. */
function readBodyInfo(slug: string): { glyph: string; name: string } {
  for (const entry of SKYFIELD_BODIES) {
    if (entry.slug === slug) {
      return { glyph: entry.glyph, name: entry.name };
    }
  }

  return { glyph: "", name: slug };
}

/** Fetches and caches all aspect events intersecting one UTC calendar day. */
async function readDayAspectEvents(
  day: string,
): Promise<CalendarEventRecord[]> {
  const cached = DAY_ASPECT_EVENTS_CACHE.get(day);

  if (cached !== undefined) {
    return cached;
  }

  const pending = IN_FLIGHT_DAY_READS.get(day);

  if (pending !== undefined) {
    return pending;
  }

  const request = (async (): Promise<CalendarEventRecord[]> => {
    try {
      const { events } = await queryApi(EventsDocument, {
        filter: withDateRule(null, [day, day]),
      });
      const records: CalendarEventRecord[] = [];

      for (const item of events) {
        if (hasAspectTag(item.tags)) {
          records.push(toEventRecord(item));
        }
      }

      DAY_ASPECT_EVENTS_CACHE.set(day, records);

      return records;
    } catch {
      return [];
    } finally {
      IN_FLIGHT_DAY_READS.delete(day);
    }
  })();

  IN_FLIGHT_DAY_READS.set(day, request);

  return request;
}

/** Evaluates whether a candidate event matches the hovered bodies and aspect, returning its score. */
function scoreAspectEvent(
  candidate: Readonly<CalendarEventRecord>,
  aspect: Readonly<SkyfieldHoveredAspect>,
  activeTimeMs: number,
): number {
  const { bodies, matchesAspect } = inspectEventTags(
    candidate.tags,
    aspect.aspectSlug,
  );

  if (
    !matchesAspect ||
    !bodies.has(aspect.bodyASlug) ||
    !bodies.has(aspect.bodyBSlug)
  ) {
    return Number.POSITIVE_INFINITY;
  }

  return (
    distanceToWindow(candidate, activeTimeMs) +
    (bodies.size === 2 ? 0 : 1_000_000)
  );
}
