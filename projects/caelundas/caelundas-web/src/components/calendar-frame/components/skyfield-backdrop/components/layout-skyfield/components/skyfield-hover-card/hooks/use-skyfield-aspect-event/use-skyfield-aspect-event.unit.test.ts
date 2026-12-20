import { renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { serveCalendarApi } from "../../../../../../../../../../../testing/calendar/calendar-api/calendar-api";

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
});
