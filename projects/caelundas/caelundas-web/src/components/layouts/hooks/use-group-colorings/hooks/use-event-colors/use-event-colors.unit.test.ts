import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { EVENT_COLOR_RULES } from "../../calendar-colors.constants";

import { useEventColors } from "./use-event-colors";

import type { CalendarEventRecord } from "../../../../../calendar-frame/events-api.types";

const { colorEvents, getEventColor } = renderHook(() => useEventColors()).result
  .current;

function colorOf(path: string): null | string {
  return EVENT_COLOR_RULES.find((rule) => rule.path === path)?.color ?? null;
}

function eventWith(
  paths: string[],
  color: null | string = null,
): CalendarEventRecord {
  return {
    color,
    durationMinutes: 0,
    end: new Date("2026-03-01T00:00:00Z"),
    id: paths.join("|"),
    name: "An event",
    note: "",
    start: new Date("2026-03-01T00:00:00Z"),
    tags: paths.map((path, index) => ({
      depth: path.split("_").length - 1,
      id: `tag-${String(index)}`,
      name: path.split("_").at(-1) ?? path,
      names: path.split("_"),
      path,
    })),
    timezone: "America/New_York",
  };
}

describe(useEventColors, () => {
  describe(getEventColor, () => {
    it("colors an event by the kind its tag falls under", () => {
      expect(
        getEventColor(
          eventWith([
            "aspect_simple_major_square",
            "body_planet_personal_mars",
          ]),
        ),
      ).toBe(colorOf("aspect_simple_major"));
    });

    it("separates the kinds of aspect and the kinds of cycle", () => {
      const colors = new Set(
        [
          "aspect_simple_major_trine",
          "aspect_simple_minor_quincunx",
          "aspect_simple_specialty_novile",
          "aspect_compound_triple_yod",
          "daily_solar",
          "daily_lunar",
          "ingress_stay_full-sign",
          "daily_twilight_civil-dawn",
        ].map((path) => getEventColor(eventWith([path]))),
      );

      expect(colors.size).toBe(8);
      expect(colors.has(null)).toBe(false);
    });

    it("takes the most specific rule when several apply", () => {
      expect(getEventColor(eventWith(["aspect", "aspect_compound_yod"]))).toBe(
        colorOf("aspect_compound"),
      );
    });

    it("does not take a tag whose name only starts like a rule's", () => {
      expect(getEventColor(eventWith(["sign_ingressive"]))).toBeNull();
    });

    it("gives none for an event no kind rule covers, whatever color it carries", () => {
      expect(
        getEventColor(eventWith(["body_planet_personal_mars"], "#123456")),
      ).toBeNull();
      expect(
        getEventColor(eventWith(["body_planet_personal_mars"])),
      ).toBeNull();
    });

    it("colors a retrograde period by its own rule", () => {
      expect(
        getEventColor(eventWith(["planetary_direction_retrograde-period"])),
      ).toBe(colorOf("planetary_direction_retrograde-period"));
      expect(colorOf("planetary_direction_retrograde-period")).not.toBeNull();
    });

    it("gives every rule a distinct color and path", () => {
      expect(new Set(EVENT_COLOR_RULES.map((rule) => rule.color)).size).toBe(
        EVENT_COLOR_RULES.length,
      );
      expect(new Set(EVENT_COLOR_RULES.map((rule) => rule.path)).size).toBe(
        EVENT_COLOR_RULES.length,
      );
    });
  });

  describe(colorEvents, () => {
    const events = [
      eventWith(["planetary_direction"], "#123456"),
      eventWith(["body_planet_personal_mars"]),
    ];

    it("colors each event when enabled", () => {
      expect(
        colorEvents(events, true).map((event) => event.color),
      ).toStrictEqual([colorOf("planetary_direction"), null]);
    });

    it("leaves every event uncolored when disabled, the data's color too", () => {
      expect(
        colorEvents(events, false).map((event) => event.color),
      ).toStrictEqual([null, null]);
    });

    it("does not change the events it is handed", () => {
      colorEvents(events, true);

      expect(events[0]?.color).toBe("#123456");
    });
  });

  it("returns its result", () => {
    const { result } = renderHook(() => useEventColors());

    expect(result.current).toStrictEqual({
      colorEvents: expect.any(Function),
      getEventColor: expect.any(Function),
      getEventKind: expect.any(Function),
    });
  });
});
