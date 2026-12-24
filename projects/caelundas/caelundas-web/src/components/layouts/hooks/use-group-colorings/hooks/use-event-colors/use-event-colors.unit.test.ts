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
  "Annual solar cycle": "event-type_solar-year",
  "Aspect patterns": "event-type_compound-aspect",
  "Daily lunar cycle": "event-type_lunar-day",
  "Daily solar cycle": "event-type_solar-day",
  "Declination aspects": "aspect-rank_declination",
  Directions: "event-type_direction",
  Eclipses: "event-type_eclipse",
  "Lunar apsides": "event-type_lunar-apsis",
  "Major aspects": "aspect-rank_major",
  "Minor aspects": "aspect-rank_minor",
  "Monthly lunar cycle": "event-type_lunar-phase",
  "Planetary phases": "event-type_synodic-phase",
  Retrogrades: "direction_retrograde",
  "Sign transits": "event-type_sign-transit",
  "Solar apsides": "event-type_solar-apsis",
  "Specialty aspects": "aspect-rank_specialty",
  Twilight: "event-type_twilight",
};

function colorOf(path: string): null | string {
  return EVENT_COLOR_RULES.find((rule) => rule.path === path)?.color ?? null;
}

function eventWith(
  keys: string[],
  color: null | string = null,
): CalendarEventRecord {
  return {
    color,
    durationMinutes: 0,
    end: new Date("2026-03-01T00:00:00Z"),
    id: keys.join("|"),
    name: "An event",
    note: "",
    start: new Date("2026-03-01T00:00:00Z"),
    tags: keys.map((key) => ({
      depth: 1,
      id: key,
      name: key,
      names: [key],
      path: key,
    })),
    timezone: "America/New_York",
  };
}

describe(useEventColors, () => {
  describe(getEventColor, () => {
    it("colors an event by the kind one of its values names", () => {
      expect(
        getEventColor(eventWith(["event-type_compound-aspect", "body_mars"])),
      ).toBe(colorOf("event-type_compound-aspect"));
    });

    it("separates the kinds of aspect and the kinds of cycle", () => {
      const colors = new Set(
        [
          "aspect-rank_major",
          "aspect-rank_minor",
          "aspect-rank_specialty",
          "aspect-rank_declination",
          "event-type_compound-aspect",
          "event-type_solar-day",
          "event-type_lunar-day",
          "event-type_sign-transit",
          "event-type_twilight",
        ].map((key) => getEventColor(eventWith([key]))),
      );

      expect(colors.size).toBe(9);
      expect(colors.has(null)).toBe(false);
    });

    it.each([
      ["aspect-rank_major", "event-type_compound-aspect"],
      ["event-type_direction", "direction_retrograde"],
    ])("takes the later rule of %s and %s", (earlier, later) => {
      expect(getEventColor(eventWith([later, earlier]))).toBe(colorOf(later));
    });

    it("does not take a key that only starts like a rule's", () => {
      expect(
        getEventColor(eventWith(["event-type_sign-transitory"])),
      ).toBeNull();
    });

    it("gives none for an event no kind rule covers, whatever color it carries", () => {
      expect(getEventColor(eventWith(["body_mars"], "#123456"))).toBeNull();
      expect(getEventColor(eventWith(["body_mars"]))).toBeNull();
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
      eventWith(["event-type_direction"], "#123456"),
      eventWith(["body_mars"]),
    ];

    it("colors each event when enabled", () => {
      expect(
        colorEvents(events, true).map((event) => event.color),
      ).toStrictEqual([colorOf("event-type_direction"), null]);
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
