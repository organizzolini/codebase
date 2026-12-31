import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { createEventRecord } from "../../../../../../../testing/calendar/calendar-records";
import { EVENT_COLOR_RULES } from "../../calendar-colors.constants";

import { useEventColors } from "./use-event-colors";

import type { CalendarEventRecord } from "../../../../../calendar-frame/events-api.types";

const { colorEvents, getEventColor } = renderHook(() => useEventColors()).result
  .current;

/**
 * The key of an example value, by its color rule's label.
 */
const ATTRIBUTE_BY_LABEL: Readonly<Record<string, string>> = {
  "Annual solar cycle": "year-event_beltane",
  "Aspect patterns": "aspect-type_compound",
  "Daily lunar cycle": "lunar-day_moonrise",
  "Daily solar cycle": "solar-day_sunrise",
  "Declination aspects": "aspect-type_declination",
  Directions: "direction_prograde",
  Eclipses: "event-type_eclipse",
  "Lunar apsides": "lunar-apsides_perigee",
  "Major aspects": "aspect-type_major",
  "Minor aspects": "aspect-type_minor",
  "Monthly lunar cycle": "lunar-phase_full-moon",
  "Planetary phases": "synodic-phase_morning-rise",
  Retrogrades: "direction_retrograde",
  "Sign transits": "event-type_sign",
  "Solar apsides": "solar-apsides_aphelion",
  "Specialty aspects": "aspect-type_specialty",
  Twilight: "twilight_civil-dawn",
};

function colorOf(path: string): null | string {
  return EVENT_COLOR_RULES.find((rule) => rule.path === path)?.color ?? null;
}

function eventWith(
  keys: string[],
  color: null | string = null,
): CalendarEventRecord {
  return createEventRecord({
    attributes: keys.map((key) => ({
      depth: 1,
      id: key.replace("_", "-"),
      name: key,
      names: [key],
      path: key,
    })),
    color,
    id: keys.join("|"),
    name: "An event",
    start: new Date("2026-03-01T00:00:00Z"),
    timezone: "America/New_York",
  });
}

describe(useEventColors, () => {
  describe(getEventColor, () => {
    it("colors an event by the kind one of its values names", () => {
      expect(
        getEventColor(eventWith(["aspect-type_compound", "body_mars"])),
      ).toBe(colorOf("aspect-type-compound"));
    });

    it("separates the kinds of aspect and the kinds of cycle", () => {
      const colors = new Set(
        [
          "aspect-type_major",
          "aspect-type_minor",
          "aspect-type_specialty",
          "aspect-type_declination",
          "aspect-type_compound",
          "solar-day_sunrise",
          "lunar-day_moonrise",
          "event-type_sign",
          "twilight_civil-dawn",
        ].map((key) => getEventColor(eventWith([key]))),
      );

      expect(colors.size).toBe(9);
      expect(colors.has(null)).toBe(false);
    });

    it("takes the later rule of two that match", () => {
      expect(getEventColor(eventWith(["direction_retrograde"]))).toBe(
        colorOf("direction-retrograde"),
      );
    });

    it("colors a station as its direction, not as a retrograde", () => {
      expect(
        getEventColor(
          eventWith(["direction_retrograde", "temporality_boundary"]),
        ),
      ).toBe(colorOf("direction"));
    });

    it("does not take a key that only starts like a rule's", () => {
      expect(
        getEventColor(eventWith(["event-type_signature", "directions_north"])),
      ).toBeNull();
    });

    it("gives none for an event no kind rule covers, whatever color it carries", () => {
      expect(getEventColor(eventWith(["body_mars"], "#123456"))).toBeNull();
      expect(getEventColor(eventWith(["body_mars"]))).toBeNull();
    });

    it.each(EVENT_COLOR_RULES)(
      "colors the $label the CLI attributes",
      ({ color, label }) => {
        expect(
          getEventColor(eventWith([ATTRIBUTE_BY_LABEL[label] ?? ""])),
        ).toBe(color);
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
      eventWith(["direction_prograde"], "#123456"),
      eventWith(["body_mars"]),
    ];

    it("colors each event when enabled", () => {
      expect(
        colorEvents(events, true).map((event) => event.color),
      ).toStrictEqual([colorOf("direction"), null]);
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
