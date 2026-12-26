import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { EVENT_COLOR_RULES } from "../../calendar-colors.constants";

import { useEventColors } from "./use-event-colors";

import type { CalendarEventRecord } from "../../../../../calendar-frame/events-api.types";

const { colorEvents, getEventColor } = renderHook(() => useEventColors()).result
  .current;

/**
 * An attribute the CLI gives events, by its color rule's label.
 */
const ATTRIBUTE_BY_LABEL: Readonly<Record<string, string>> = {
  "Annual solar cycle": "event-subtype-solar-year",
  "Aspect patterns": "event-subtype-compound-aspect",
  "Daily lunar cycle": "event-subtype-lunar-day",
  "Daily solar cycle": "event-subtype-solar-day",
  "Declination aspects": "aspect-rank-declination",
  Directions: "event-subtype-direction",
  Eclipses: "event-subtype-eclipse",
  "Lunar apsides": "event-subtype-lunar-apsis",
  "Major aspects": "aspect-rank-major",
  "Minor aspects": "aspect-rank-minor",
  "Monthly lunar cycle": "event-subtype-lunar-phase",
  "Planetary phases": "event-subtype-synodic-phase",
  Retrogrades: "direction-retrograde",
  "Sign transits": "event-subtype-sign-transit",
  "Solar apsides": "event-subtype-solar-apsis",
  "Specialty aspects": "aspect-rank-specialty",
  Twilight: "event-subtype-twilight",
};

function colorOf(path: string): null | string {
  return EVENT_COLOR_RULES.find((rule) => rule.path === path)?.color ?? null;
}

function eventWith(
  keys: string[],
  color: null | string = null,
): CalendarEventRecord {
  return {
    attributes: keys.map((key) => ({
      depth: 1,
      id: key,
      name: key,
      names: [key],
      path: key,
    })),
    color,
    durationMinutes: 0,
    end: new Date("2026-03-01T00:00:00Z"),
    id: keys.join("|"),
    name: "An event",
    note: "",
    start: new Date("2026-03-01T00:00:00Z"),
    timezone: "America/New_York",
  };
}

describe(useEventColors, () => {
  describe(getEventColor, () => {
    it("colors an event by the kind one of its values names", () => {
      expect(
        getEventColor(
          eventWith(["event-subtype-compound-aspect", "body-mars"]),
        ),
      ).toBe(colorOf("event-subtype-compound-aspect"));
    });

    it("separates the kinds of aspect and the kinds of cycle", () => {
      const colors = new Set(
        [
          "aspect-rank-major",
          "aspect-rank-minor",
          "aspect-rank-specialty",
          "aspect-rank-declination",
          "event-subtype-compound-aspect",
          "event-subtype-solar-day",
          "event-subtype-lunar-day",
          "event-subtype-sign-transit",
          "event-subtype-twilight",
        ].map((key) => getEventColor(eventWith([key]))),
      );

      expect(colors.size).toBe(9);
      expect(colors.has(null)).toBe(false);
    });

    it.each([
      ["aspect-rank-major", "event-subtype-compound-aspect"],
      ["event-subtype-direction", "direction-retrograde"],
    ])("takes the later rule of %s and %s", (earlier, later) => {
      expect(getEventColor(eventWith([later, earlier]))).toBe(colorOf(later));
    });

    it("does not take a key that only starts like a rule's", () => {
      expect(
        getEventColor(eventWith(["event-subtype_sign-transitory"])),
      ).toBeNull();
    });

    it("gives none for an event no kind rule covers, whatever color it carries", () => {
      expect(getEventColor(eventWith(["body-mars"], "#123456"))).toBeNull();
      expect(getEventColor(eventWith(["body-mars"]))).toBeNull();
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
      eventWith(["event-subtype-direction"], "#123456"),
      eventWith(["body-mars"]),
    ];

    it("colors each event when enabled", () => {
      expect(
        colorEvents(events, true).map((event) => event.color),
      ).toStrictEqual([colorOf("event-subtype-direction"), null]);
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
