import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { EVENT_COLOR_RULES } from "../../calendar-colors.constants";

import { useEventColors } from "./use-event-colors";

import type { CalendarEventRecord } from "../../../../../calendar-frame/events-api.types";

const { colorEvents, getEventColor } = renderHook(() => useEventColors()).result
  .current;

/**
 * A tag the CLI gives events, by its color rule's label.
 */
const TAG_BY_LABEL: Readonly<Record<string, string>> = {
  "Annual solar cycle": "yearly_quarters_equinox_vernal-equinox",
  "Aspect patterns": "aspect_compound_triple_yod",
  "Daily lunar cycle": "daily_lunar_rise",
  "Daily solar cycle": "daily_solar_rise",
  "Declination aspects": "aspect_simple_declination_parallel",
  Directions: "planetary_direction_station_retrograde",
  Eclipses: "eclipse_solar_total",
  "Lunar apsides": "lunar_apsides_perigee",
  "Major aspects": "aspect_simple_major",
  "Minor aspects": "aspect_simple_minor",
  "Monthly lunar cycle": "lunar_phase_full",
  "Planetary phases": "planetary_synodic_venusian",
  Retrogrades: "planetary_direction_retrograde",
  "Sign transits": "sign_transit_full",
  "Specialty aspects": "aspect_simple_specialty",
  Twilight: "daily_twilight_civil-dawn",
};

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
          eventWith(["aspect_compound_triple_yod", "body_planet_mars"]),
        ),
      ).toBe(colorOf("aspect_compound"));
    });

    it("separates the kinds of aspect and the kinds of cycle", () => {
      const colors = new Set(
        [
          "aspect_simple_major",
          "aspect_simple_minor",
          "aspect_simple_specialty",
          "aspect_simple_declination_parallel",
          "aspect_compound_triple_yod",
          "daily_solar",
          "daily_lunar",
          "sign_transit_full",
          "daily_twilight_civil-dawn",
        ].map((path) => getEventColor(eventWith([path]))),
      );

      expect(colors.size).toBe(9);
      expect(colors.has(null)).toBe(false);
    });

    it("takes the most specific rule when several apply", () => {
      expect(
        getEventColor(eventWith(["aspect", "aspect_compound_triple_yod"])),
      ).toBe(colorOf("aspect_compound"));
    });

    it("does not take a tag whose name only starts like a rule's", () => {
      expect(getEventColor(eventWith(["sign_transitory"]))).toBeNull();
    });

    it("gives none for an event no kind rule covers, whatever color it carries", () => {
      expect(
        getEventColor(eventWith(["body_planet_mars"], "#123456")),
      ).toBeNull();
      expect(getEventColor(eventWith(["body_planet_mars"]))).toBeNull();
    });

    it.each(EVENT_COLOR_RULES)(
      "colors the $label the CLI tags",
      ({ color, label }) => {
        expect(getEventColor(eventWith([TAG_BY_LABEL[label] ?? ""]))).toBe(
          color,
        );
      },
    );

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
      eventWith(["body_planet_mars"]),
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
