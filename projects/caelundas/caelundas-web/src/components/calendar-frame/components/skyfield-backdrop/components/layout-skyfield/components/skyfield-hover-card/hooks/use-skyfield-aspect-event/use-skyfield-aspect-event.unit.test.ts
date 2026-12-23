import { renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  createQueryWrapper,
  createTestQueryClient,
} from "../../../../../../../../../../../testing/api/query-client";
import { serveCalendarApi } from "../../../../../../../../../../../testing/calendar/calendar-api/calendar-api";
import { toCalendarEventsInput } from "../../../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-levels/calendar-events-api.utilities";
import { calendarEventsOptions } from "../../../../../../../../events-api.utilities";
import { publishSkyfieldEvents } from "../../../../../../hooks/use-skyfield-overrides/skyfield-store.utilities";

import { useSkyfieldAspectEvent } from "./use-skyfield-aspect-event";
import { FAILED_DAY_RETRY_MILLISECONDS } from "./use-skyfield-aspect-event.constants";

const ASPECT = {
  actualAngleDegrees: 60.1,
  aspectGlyph: "⚹\uFE0E",
  aspectName: "Sextile",
  aspectSlug: "sextile",
  bodyASlug: "neptune",
  bodyBSlug: "pluto",
};

/** The key of one day's read. */
function toDayKey(day: string): readonly unknown[] {
  return calendarEventsOptions(
    toCalendarEventsInput({
      days: [day, day],
      page: { limit: 500, page: 1 },
    }),
  ).queryKey;
}

const client = createTestQueryClient();
const options = { wrapper: createQueryWrapper(client) };

describe(useSkyfieldAspectEvent, () => {
  beforeEach(() => {
    client.clear();
  });

  afterEach(() => {
    vi.useRealTimers();
    publishSkyfieldEvents([]);
  });

  it("returns its result", () => {
    const { result } = renderHook(
      () => useSkyfieldAspectEvent({ aspect: undefined }),
      options,
    );

    expect(result.current).toStrictEqual({
      event: undefined,
      position: { left: 14, top: 14 },
    });
  });

  it("loads the matching database aspect event through calendarEvents and falls back when unmatched or failing", async () => {
    const api = serveCalendarApi({
      events: [
        {
          end: "2026-12-01T02:00:00.000Z",
          id: "ev-compound",
          name: "✨ Neptune, Pluto, Uranus sextile",
          note: "Neptune, Pluto, Uranus sextile",
          start: "2026-11-30T00:00:00.000Z",
          tagIds: [
            "aspect_simple_major_sextile",
            "body_planet_neptune",
            "body_planet_pluto",
            "body_planet_uranus",
          ],
          timezone: "America/New_York",
        },
        {
          end: "2033-07-15T03:33:00.000Z",
          id: "ev-exact",
          name: "♆⚹♇ Neptune sextile Pluto",
          note: "Neptune sextile Pluto",
          start: "2025-02-28T09:37:00.000Z",
          tagIds: [
            "aspect_simple_major_sextile",
            "body_planet_neptune",
            "body_planet_pluto",
          ],
          timezone: "America/New_York",
        },
        {
          end: "2026-12-01T18:00:00.000Z",
          id: "ev-later",
          name: "☉△☽ Sun trine Moon",
          note: "Sun trine Moon",
          start: "2026-12-01T16:00:00.000Z",
          tagIds: [
            "aspect_simple_major_trine",
            "body_luminary_sun",
            "body_luminary_moon",
          ],
          timezone: "America/New_York",
        },
        {
          end: "2026-12-01T12:00:00.000Z",
          id: "ev-other",
          name: "Moon enters Virgo",
          note: "Moon enters Virgo",
          start: "2026-12-01T12:00:00.000Z",
          tagIds: ["sign_zodiac_virgo"],
          timezone: "America/New_York",
        },
      ],
      tags: [
        { id: "aspect", name: "Aspect", parentId: null },
        { id: "aspect_simple", name: "Simple", parentId: "aspect" },
        { id: "aspect_simple_major", name: "Major", parentId: "aspect_simple" },
        {
          id: "aspect_simple_major_sextile",
          name: "Sextile",
          parentId: "aspect_simple_major",
        },
        {
          id: "aspect_simple_major_trine",
          name: "Trine",
          parentId: "aspect_simple_major",
        },
        { id: "body", name: "Body", parentId: null },
        { id: "body_luminary", name: "Luminary", parentId: "body" },
        { id: "body_luminary_sun", name: "Sun", parentId: "body_luminary" },
        { id: "body_luminary_moon", name: "Moon", parentId: "body_luminary" },
        { id: "body_planet", name: "Planet", parentId: "body" },
        {
          id: "body_planet_neptune",
          name: "Neptune",
          parentId: "body_planet",
        },
        { id: "body_planet_pluto", name: "Pluto", parentId: "body_planet" },
        { id: "body_planet_uranus", name: "Uranus", parentId: "body_planet" },
        { id: "sign", name: "Sign", parentId: null },
        { id: "sign_zodiac", name: "Zodiac", parentId: "sign" },
        { id: "sign_zodiac_virgo", name: "Virgo", parentId: "sign_zodiac" },
      ],
    });

    const timeMs = Date.parse("2026-12-01T12:00:00.000Z");
    const concurrent = renderHook(
      () => useSkyfieldAspectEvent({ aspect: ASPECT, timeMs }),
      options,
    );
    const { rerender, result } = renderHook(
      (parameters: {
        aspect: typeof ASPECT;
        timeMs?: number;
        timeZone?: string;
      }) => useSkyfieldAspectEvent(parameters),
      {
        ...options,
        initialProps: { aspect: ASPECT, timeMs, timeZone: "America/New_York" },
      },
    );

    expect(result.current.event?.note).toBe("Neptune sextile Pluto");

    await waitFor(() => {
      expect(result.current.event?.id).toBe("ev-exact");
    });

    expect(concurrent.result.current.event?.id).toBe("ev-exact");
    expect(result.current.event?.tags).toHaveLength(3);

    rerender({
      aspect: {
        actualAngleDegrees: 120,
        aspectGlyph: "△\uFE0E",
        aspectName: "Trine",
        aspectSlug: "trine",
        bodyASlug: "sun",
        bodyBSlug: "moon",
      },
      timeMs,
      timeZone: "UTC",
    });

    expect(result.current.event?.id).toBe("ev-later");

    rerender({
      aspect: {
        actualAngleDegrees: 90,
        aspectGlyph: "□\uFE0E",
        aspectName: "Square",
        aspectSlug: "square",
        bodyASlug: "unknown",
        bodyBSlug: "mars",
      },
      timeMs,
      timeZone: "UTC",
    });

    expect(result.current.event?.id).toBe(
      "skyfield-aspect:square:unknown:mars",
    );
    expect(result.current.event?.note).toBe("unknown square Mars");

    api.fail("offline");

    const failingTimeMs = Date.parse("2026-12-02T12:00:00.000Z");

    rerender({ aspect: ASPECT, timeMs: failingTimeMs, timeZone: "UTC" });

    expect(result.current.event?.id).toBe(
      "skyfield-aspect:sextile:neptune:pluto",
    );
  });

  it("leaves a day that failed alone for a while, then reads it again as the pointer moves", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const api = serveCalendarApi();
    api.fail("offline");
    const timeMs = Date.parse("2026-12-03T12:00:00.000Z");
    const { rerender } = renderHook(
      (moved: number) =>
        useSkyfieldAspectEvent({ aspect: ASPECT, timeMs: timeMs + moved }),
      { ...options, initialProps: 0 },
    );
    await waitFor(() => {
      expect(client.getQueryState(toDayKey("2026-12-03"))?.status).toBe(
        "error",
      );
    });

    rerender(1);

    expect(client.isFetching()).toBe(0);

    vi.setSystemTime(Date.now() + FAILED_DAY_RETRY_MILLISECONDS);
    rerender(2);

    expect(client.isFetching()).toBe(1);
  });

  it("matches published store events by exact eventId or eclipse tag and handles invalid timezone and a day already read", async () => {
    const start = new Date("2026-08-12T17:00:00.000Z");
    const end = new Date("2026-08-12T19:00:00.000Z");

    publishSkyfieldEvents([
      {
        color: null,
        durationMinutes: 120,
        end,
        id: "eclipse-exact-1",
        name: "Total Solar Eclipse",
        note: "Total Solar Eclipse",
        start,
        tags: [
          {
            depth: 2,
            id: "eclipse_solar_total",
            name: "Solar",
            names: ["Eclipse", "Solar", "Total"],
            path: "eclipse_solar_total",
          },
        ],
        timezone: "UTC",
      },
    ]);

    const initialProps: Parameters<typeof useSkyfieldAspectEvent>[0] = {
      aspect: {
        actualAngleDegrees: 0,
        aspectGlyph: "☀︎",
        aspectName: "Total Solar Eclipse",
        aspectSlug: "solar",
        bodyASlug: "sun",
        bodyBSlug: "moon",
        eventId: "eclipse-exact-1",
      },
      timeMs: start.getTime(),
      timeZone: "Not/A_Zone",
    };

    const { rerender, result } = renderHook(
      (parameters: Parameters<typeof useSkyfieldAspectEvent>[0]) =>
        useSkyfieldAspectEvent(parameters),
      { ...options, initialProps },
    );

    expect(result.current.event?.id).toBe("eclipse-exact-1");

    // Also matches eclipse without eventId via Eclipse / tag path (both before and after the window)
    rerender({
      aspect: {
        actualAngleDegrees: 0,
        aspectGlyph: "☀︎",
        aspectName: "Solar Eclipse",
        aspectSlug: "solar",
        bodyASlug: "sun",
        bodyBSlug: "moon",
      },
      timeMs: start.getTime() - 10_000,
      timeZone: "UTC",
    });

    expect(result.current.event?.id).toBe("eclipse-exact-1");

    rerender({
      aspect: {
        actualAngleDegrees: 0,
        aspectGlyph: "☀︎",
        aspectName: "Solar Eclipse",
        aspectSlug: "solar",
        bodyASlug: "sun",
        bodyBSlug: "moon",
      },
      timeMs: end.getTime() + 10_000,
      timeZone: "UTC",
    });

    expect(result.current.event?.id).toBe("eclipse-exact-1");

    // Pre-populated day cache resolves immediately on mount without firing another request
    client.setQueryData(toDayKey("2026-08-14"), {
      eventPage: {
        events: [
          {
            color: null,
            durationMinutes: 60,
            end: new Date("2026-08-14T15:00:00.000Z"),
            id: "ev-grand-trine",
            name: "Grand Trine",
            note: "Grand Trine",
            start: new Date("2026-08-14T14:00:00.000Z"),
            tags: [
              {
                depth: 2,
                id: "aspect_compound_grand_trine",
                name: "Grand Trine",
                names: ["Aspect", "Compound", "Grand Trine"],
                path: "aspect_compound_grand-trine",
              },
              {
                depth: 2,
                id: "body_luminary_sun",
                name: "Sun",
                names: ["Body", "Sun"],
                path: "body_sun",
              },
              {
                depth: 2,
                id: "body_planet_jupiter",
                name: "Jupiter",
                names: ["Body", "Jupiter"],
                path: "body_jupiter",
              },
            ],
            timezone: "UTC",
          },
        ],
        page: { count: 1, limit: 500, page: 1, total: 1 },
      },
      groupPage: null,
      timezone: "UTC",
      values: [],
    });

    const cachedHook = renderHook(
      () =>
        useSkyfieldAspectEvent({
          aspect: {
            actualAngleDegrees: 120,
            aspectGlyph: "△\uFE0E",
            aspectName: "Trine",
            aspectSlug: "trine",
            bodyASlug: "sun",
            bodyBSlug: "jupiter",
            compoundSlug: "grand_trine",
          },
          timeMs: Date.parse("2026-08-14T14:30:00.000Z"),
          timeZone: "UTC",
        }),
      options,
    );

    expect(cachedHook.result.current.event?.id).toBe("ev-grand-trine");

    publishSkyfieldEvents([]);

    serveCalendarApi({
      events: [
        {
          end: "2026-08-13T18:00:00.000Z",
          id: "ev-ecl-api",
          name: "Solar Eclipse",
          note: "Solar Eclipse",
          start: "2026-08-13T17:00:00.000Z",
          tagIds: ["eclipse_solar_total"],
          timezone: "UTC",
        },
      ],
      tags: [
        { id: "eclipse", name: "Eclipse", parentId: null },
        { id: "eclipse_solar", name: "Solar", parentId: "eclipse" },
        {
          id: "eclipse_solar_total",
          name: "Total",
          parentId: "eclipse_solar",
        },
      ],
    });

    rerender({
      aspect: {
        actualAngleDegrees: 0,
        aspectGlyph: "☀︎",
        aspectName: "Solar Eclipse",
        aspectSlug: "solar",
        bodyASlug: "sun",
        bodyBSlug: "moon",
      },
      timeMs: Date.parse("2026-08-13T17:30:00.000Z"),
      timeZone: "UTC",
    });

    await waitFor(() => {
      expect(result.current.event?.id).toBe("ev-ecl-api");
    });

    // Lunar eclipse without body tags also matches Eclipse / Lunar tag path
    publishSkyfieldEvents([
      {
        color: null,
        durationMinutes: 60,
        end: new Date("2026-08-28T05:00:00.000Z"),
        id: "ev-lunar-eclipse",
        name: "Partial Lunar Eclipse",
        note: "Partial Lunar Eclipse",
        start: new Date("2026-08-28T04:00:00.000Z"),
        tags: [
          {
            depth: 2,
            id: "eclipse_lunar_partial",
            name: "Lunar",
            names: ["Eclipse", "Lunar", "Partial"],
            path: "eclipse_lunar_partial",
          },
        ],
        timezone: "UTC",
      },
    ]);

    rerender({
      aspect: {
        actualAngleDegrees: 180,
        aspectGlyph: "☾",
        aspectName: "Lunar Eclipse",
        aspectSlug: "lunar",
        bodyASlug: "sun",
        bodyBSlug: "moon",
      },
      timeMs: Date.parse("2026-08-28T04:30:00.000Z"),
      timeZone: "UTC",
    });

    expect(result.current.event?.id).toBe("ev-lunar-eclipse");
  });
});
