import { renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  createQueryWrapper,
  createTestQueryClient,
} from "../../../../../../../../../testing/api/query-client";
import { serveCalendarApi } from "../../../../../../../../../testing/calendar/calendar-api/calendar-api";
import { createEventRecord } from "../../../../../../../../../testing/calendar/calendar-records";
import { calendarEventsOptions } from "../../../../../../../calendar-frame/events-api.utilities";
import { toCalendarEventsInput } from "../../../../../../../calendar-page/components/index-calendar/components/layout-groups-provider/hooks/use-group-facets/calendar-events-api.utilities";
import { useSkyfieldStore } from "../../../../../../hooks/use-skyfield-store/use-skyfield-store";

import { useSkyfieldAspectEvent } from "./use-skyfield-aspect-event";
import { FAILED_DAY_RETRY_MILLISECONDS } from "./use-skyfield-aspect-event.constants";

const { publishSkyfieldEvents } = renderHook(() => useSkyfieldStore()).result
  .current;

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
      page: { page: 1, size: 500 },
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
      attributes: [
        { id: "simple-aspect", name: "Simple Aspect", parentId: null },
        {
          id: "simple-aspect-sextile",
          name: "Sextile",
          parentId: "simple-aspect",
        },
        { id: "simple-aspect-trine", name: "Trine", parentId: "simple-aspect" },
        { id: "body", name: "Body", parentId: null },
        { id: "body-sun", name: "Sun", parentId: "body" },
        { id: "body-moon", name: "Moon", parentId: "body" },
        { id: "body-neptune", name: "Neptune", parentId: "body" },
        { id: "body-pluto", name: "Pluto", parentId: "body" },
        { id: "body-uranus", name: "Uranus", parentId: "body" },
        { id: "sign", name: "Sign", parentId: null },
        { id: "sign-virgo", name: "Virgo", parentId: "sign" },
      ],
      events: [
        {
          attributeIds: [
            "simple-aspect-sextile",
            "body-neptune",
            "body-pluto",
            "body-uranus",
          ],
          end: "2026-12-01T02:00:00.000Z",
          id: "ev-compound",
          name: "✨ Neptune, Pluto, Uranus sextile",
          note: "Neptune, Pluto, Uranus sextile",
          start: "2026-11-30T00:00:00.000Z",
          timezone: "America/New_York",
        },
        {
          attributeIds: ["simple-aspect-sextile", "body-neptune", "body-pluto"],
          end: "2033-07-15T03:33:00.000Z",
          id: "ev-exact",
          name: "♆⚹♇ Neptune sextile Pluto",
          note: "Neptune sextile Pluto",
          start: "2025-02-28T09:37:00.000Z",
          timezone: "America/New_York",
        },
        {
          attributeIds: ["simple-aspect-trine", "body-sun", "body-moon"],
          end: "2026-12-01T18:00:00.000Z",
          id: "ev-later",
          name: "☉△☽ Sun trine Moon",
          note: "Sun trine Moon",
          start: "2026-12-01T16:00:00.000Z",
          timezone: "America/New_York",
        },
        {
          attributeIds: ["sign-virgo"],
          end: "2026-12-01T12:00:00.000Z",
          id: "ev-other",
          name: "Moon enters Virgo",
          note: "Moon enters Virgo",
          start: "2026-12-01T12:00:00.000Z",
          timezone: "America/New_York",
        },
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
    expect(result.current.event?.attributes).toHaveLength(3);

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

  it("matches published store events by exact eventId or eclipse attribute and handles invalid timezone and a day already read", async () => {
    const start = new Date("2026-08-12T17:00:00.000Z");
    const end = new Date("2026-08-12T19:00:00.000Z");

    publishSkyfieldEvents([
      createEventRecord({
        attributes: [
          {
            depth: 2,
            id: "eclipse-type-total-solar",
            name: "Solar Eclipse",
            names: ["Eclipse", "Solar Eclipse"],
            path: "eclipse-type_total-solar",
          },
        ],
        durationMinutes: 120,
        end,
        id: "eclipse-exact-1",
        name: "Total Solar Eclipse",
        note: "Total Solar Eclipse",
        start,
      }),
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

    // Also matches eclipse without eventId via Eclipse / attribute path (both before and after the window)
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
          createEventRecord({
            attributes: [
              {
                depth: 2,
                id: "compound-aspect-grand-trine",
                name: "Grand Trine",
                names: ["Compound Aspect", "Grand Trine"],
                path: "compound-aspect_grand-trine",
              },
              {
                depth: 2,
                id: "body-sun",
                name: "Sun",
                names: ["Body", "Sun"],
                path: "body_sun",
              },
              {
                depth: 2,
                id: "body-jupiter",
                name: "Jupiter",
                names: ["Body", "Jupiter"],
                path: "body_jupiter",
              },
            ],
            durationMinutes: 60,
            end: new Date("2026-08-14T15:00:00.000Z"),
            id: "ev-grand-trine",
            name: "Grand Trine",
            note: "Grand Trine",
            start: new Date("2026-08-14T14:00:00.000Z"),
          }),
        ],
        page: { count: 1, page: 1, size: 500, total: 1 },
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
      attributes: [
        { id: "eclipse-type", name: "Eclipse Type", parentId: null },
        {
          id: "eclipse-type-total-solar",
          name: "Total Solar",
          parentId: "eclipse-type",
        },
      ],
      events: [
        {
          attributeIds: ["eclipse-type-total-solar"],
          end: "2026-08-13T18:00:00.000Z",
          id: "ev-ecl-api",
          name: "Solar Eclipse",
          note: "Solar Eclipse",
          start: "2026-08-13T17:00:00.000Z",
          timezone: "UTC",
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

    // Lunar eclipse without body attributes also matches Eclipse / Lunar attribute path
    publishSkyfieldEvents([
      createEventRecord({
        attributes: [
          {
            depth: 2,
            id: "eclipse-type-total-lunar",
            name: "Lunar",
            names: ["Eclipse", "Lunar", "Partial"],
            path: "eclipse-type_total-lunar",
          },
        ],
        durationMinutes: 60,
        end: new Date("2026-08-28T05:00:00.000Z"),
        id: "ev-lunar-eclipse",
        name: "Partial Lunar Eclipse",
        note: "Partial Lunar Eclipse",
        start: new Date("2026-08-28T04:00:00.000Z"),
      }),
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
