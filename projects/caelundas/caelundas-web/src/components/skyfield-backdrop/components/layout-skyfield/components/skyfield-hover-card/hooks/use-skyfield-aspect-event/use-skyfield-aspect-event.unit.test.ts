import { renderHook, waitFor } from "@testing-library/react";
import { HttpResponse } from "msw";
import { describe, expect, it } from "vitest";

import { caelundasApi } from "../../../../../../../../../testing/api/caelundas-api";
import { serveGraphqlApi } from "../../../../../../../../../testing/api/graphql-api";
import { EventsDocument } from "../../../../../../../../graphql/generated/operations";

import { useSkyfieldAspectEvent } from "./use-skyfield-aspect-event";

const ASPECT = {
  actualAngleDegrees: 60.1,
  aspectGlyph: "⚹\uFE0E",
  aspectName: "Sextile",
  aspectSlug: "sextile",
  bodyASlug: "neptune",
  bodyBSlug: "pluto",
};

describe(useSkyfieldAspectEvent, () => {
  it("returns its result", () => {
    const { result } = renderHook(() =>
      useSkyfieldAspectEvent({ aspect: undefined }),
    );

    expect(result.current).toStrictEqual({
      event: undefined,
      position: { left: 14, top: 14 },
    });
  });

  it("loads the matching database aspect event for the active day and falls back when unmatched or failing", async () => {
    serveGraphqlApi(
      caelundasApi.query(EventsDocument, () =>
        HttpResponse.json({
          data: {
            events: [
              {
                durationMinutes: 60,
                end: "2026-12-01T02:00:00.000Z",
                groups: [],
                id: "ev-compound",
                name: "✨ Neptune, Pluto, Uranus sextile",
                note: "Neptune, Pluto, Uranus sextile",
                start: "2026-11-30T00:00:00.000Z",
                startLocalDay: "2026-11-30",
                startLocalHour: 0,
                tags: [
                  {
                    depth: 3,
                    id: "t-sex",
                    name: "Sextile",
                    path: "Aspect / Simple / Major / Sextile",
                  },
                  {
                    depth: 2,
                    id: "t-nep",
                    name: "Neptune",
                    path: "Body / Planet / Neptune",
                  },
                  {
                    depth: 2,
                    id: "t-plu",
                    name: "Pluto",
                    path: "Body / Planet / Pluto",
                  },
                  {
                    depth: 2,
                    id: "t-ura",
                    name: "Uranus",
                    path: "Body / Planet / Uranus",
                  },
                ],
                timezone: "America/New_York",
              },
              {
                durationMinutes: 4_404_596,
                end: "2033-07-15T03:33:00.000Z",
                groups: [],
                id: "ev-exact",
                name: "♆⚹♇ Neptune sextile Pluto",
                note: "Neptune sextile Pluto",
                start: "2025-02-28T09:37:00.000Z",
                startLocalDay: "2025-02-28",
                startLocalHour: 4,
                tags: [
                  {
                    depth: 3,
                    id: "t-sex",
                    name: "Sextile",
                    path: "Aspect / Simple / Major / Sextile",
                  },
                  {
                    depth: 2,
                    id: "t-nep",
                    name: "Neptune",
                    path: "Body / Planet / Neptune",
                  },
                  {
                    depth: 2,
                    id: "t-plu",
                    name: "Pluto",
                    path: "Body / Planet / Pluto",
                  },
                ],
                timezone: "America/New_York",
              },
              {
                durationMinutes: 60,
                end: "2026-12-01T18:00:00.000Z",
                groups: [],
                id: "ev-later",
                name: "☉△☽ Sun trine Moon",
                note: "Sun trine Moon",
                start: "2026-12-01T16:00:00.000Z",
                startLocalDay: "2026-12-01",
                startLocalHour: 11,
                tags: [
                  {
                    depth: 3,
                    id: "t-tri",
                    name: "Trine",
                    path: "Aspect / Simple / Major / Trine",
                  },
                  {
                    depth: 2,
                    id: "t-sun",
                    name: "Sun",
                    path: "Body / Luminary / Sun",
                  },
                  {
                    depth: 2,
                    id: "t-moon",
                    name: "Moon",
                    path: "Body / Luminary / Moon",
                  },
                ],
                timezone: "America/New_York",
              },
              {
                durationMinutes: 0,
                end: "2026-12-01T12:00:00.000Z",
                groups: [],
                id: "ev-other",
                name: "Moon enters Virgo",
                note: "Moon enters Virgo",
                start: "2026-12-01T12:00:00.000Z",
                startLocalDay: "2026-12-01",
                startLocalHour: 7,
                tags: [
                  {
                    depth: 2,
                    id: "t-virgo",
                    name: "Virgo",
                    path: "Sign / Zodiac / Virgo",
                  },
                ],
                timezone: "America/New_York",
              },
            ],
          },
        }),
      ),
    );

    const timeMs = Date.parse("2026-12-01T12:00:00.000Z");
    const concurrent = renderHook(() =>
      useSkyfieldAspectEvent({ aspect: ASPECT, timeMs }),
    );
    const { rerender, result } = renderHook(
      (parameters: {
        aspect: typeof ASPECT;
        timeMs?: number;
        timeZone?: string;
      }) => useSkyfieldAspectEvent(parameters),
      {
        initialProps: { aspect: ASPECT, timeMs, timeZone: "America/New_York" },
      },
    );

    // Immediate fallback before the network response lands
    expect(result.current.event?.note).toBe("Neptune sextile Pluto");

    await waitFor(() => {
      expect(result.current.event?.id).toBe("ev-exact");
    });

    expect(concurrent.result.current.event?.id).toBe("ev-exact");
    expect(result.current.event?.tags).toHaveLength(3);

    // Event starting after activeTimeMs still matches when no overlapping event exists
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

    // Unmatched aspect on cached day returns fallback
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

    // Failed fetch on another day keeps fallback cleanly
    serveGraphqlApi(
      caelundasApi.query(EventsDocument, () => HttpResponse.error()),
    );

    const failingTimeMs = Date.parse("2026-12-02T12:00:00.000Z");

    rerender({ aspect: ASPECT, timeMs: failingTimeMs, timeZone: "UTC" });

    expect(result.current.event?.id).toBe(
      "skyfield-aspect:sextile:neptune:pluto",
    );
  });
});
