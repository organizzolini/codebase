import { createMock } from "@golevelup/ts-vitest";
import moment, { type Moment } from "moment-timezone";
import { describe, expect, it } from "vitest";

import { LoggerService } from "@codebase/observability";

import { EphemerisDownloadService } from "../../../../../ephemeris-download/ephemeris-download.service";
import { EphemerisService } from "../../../../../ephemeris/ephemeris.service";
import { MathService } from "../../../../../ephemeris/modules/math/math.service";
import { ProgressiveUtilitiesService } from "../../../../../progressive-utilities/progressive-utilities.service";
import { MARGIN_MINUTES } from "../../../../perfective.constants";

import { ElongationSpansService } from "./modules/elongation-spans/elongation-spans.service";
import { InnerPlanetPhaseService } from "./modules/inner-planet-phase/inner-planet-phase.service";
import { MartianPhaseService } from "./modules/martian-phase/martian-phase.service";
import { PhaseCalculationService } from "./modules/phase-calculation/phase-calculation.service";
import { ELONGATION_PLANETS } from "./phases.constants";
import { PhasesService } from "./phases.service";

import type { DetectedCalendarEvent } from "../../../../../calendar-events/calendar-events.types";

const mathService = new MathService();
const ephemerisService = new EphemerisService(
  createMock(),
  createMock(),
  new EphemerisDownloadService(new LoggerService()),
  createMock(),
  createMock(),
  createMock(),
);
const logger = new LoggerService();
const progressiveUtilitiesService = new ProgressiveUtilitiesService(logger);
const phaseCalculationService = new PhaseCalculationService(
  logger,
  ephemerisService,
  mathService,
);
const innerPlanetPhaseService = new InnerPlanetPhaseService(
  logger,
  phaseCalculationService,
  progressiveUtilitiesService,
);
const martianPhaseService = new MartianPhaseService(
  logger,
  phaseCalculationService,
);
const service = new PhasesService(
  logger,
  innerPlanetPhaseService,
  martianPhaseService,
  new ElongationSpansService(logger, progressiveUtilitiesService),
);

const [venus, mercury] = ELONGATION_PLANETS;

describe("phases.events integration", () => {
  /**
   * Mock ephemeris with a configurable longitude step; planet and Sun must move
   * at different rates to cross the 6° rise and set threshold.
   */
  function createMockEphemeris(
    baseTime: Moment,
    config: {
      distance: number;
      illumination: number;
      longitude: number;
      step?: number;
    },
  ): Record<
    string,
    {
      distance: number;
      distanceSpeed: number;
      illumination: number;
      latitude: number;
      longitude: number;
      magnitude: number;
      phaseAngle: number;
    }
  > {
    const step = config.step ?? 0.1;
    const ephemeris: Record<
      string,
      {
        distance: number;
        distanceSpeed: number;
        illumination: number;
        latitude: number;
        longitude: number;
        magnitude: number;
        phaseAngle: number;
      }
    > = {};

    // Create data for MARGIN_MINUTES before, current, and MARGIN_MINUTES after
    for (let index = -MARGIN_MINUTES; index <= MARGIN_MINUTES + 1; index++) {
      const time = baseTime.clone().add(index, "minutes");
      ephemeris[time.toISOString()] = {
        distance: config.distance + index * 0.001,
        distanceSpeed: 0.001,
        illumination: config.illumination + index * 0.01,
        latitude: 0,
        longitude: config.longitude + index * step,
        // Steadily dimming, so no minute is a greatest brilliancy.
        magnitude: index * 0.001,
        phaseAngle: 90,
      };
    }

    return ephemeris;
  }

  /** The phase events of a planet at a minute. */
  function detectPhases(
    planet: "mars" | "mercury" | "venus",
    minute: Moment,
    ephemerides: Record<
      "planet" | "sun",
      ReturnType<typeof createMockEphemeris>
    >,
  ): DetectedCalendarEvent[] {
    const shared = { minute, sunCoordinateEphemeris: ephemerides.sun };

    return planet === "mars"
      ? service.getMartianPhaseEvents({
          ...shared,
          marsCoordinateEphemeris: ephemerides.planet,
          marsIlluminationEphemeris: ephemerides.planet,
        })
      : service.getInnerPlanetPhaseEvents({
          ...shared,
          illuminationEphemeris: ephemerides.planet,
          planet: planet === "venus" ? venus : mercury,
          planetCoordinateEphemeris: ephemerides.planet,
        });
  }

  const planets = [
    ["venus", "Venus", "Venusian"],
    ["mercury", "Mercury", "Mercurian"],
    ["mars", "Mars", "Martian"],
  ] as const;

  describe.each(planets)("rise and set of %s", (planet, name, tag) => {
    const minute = moment.utc("2024-01-15T06:00:00.000Z");
    // The planet gains on the Sun, at 100°, by 0.05° a minute.
    const detectAt = (
      longitude: number,
      step = 0.15,
    ): DetectedCalendarEvent[] =>
      detectPhases(planet, minute, {
        planet: createMockEphemeris(minute, {
          distance: 0.7,
          illumination: 40,
          longitude,
          step,
        }),
        sun: createMockEphemeris(minute, {
          distance: 1,
          illumination: 100,
          longitude: 100,
        }),
      });

    it.each([
      ["Morning Set", "closes to 6° west", 94],
      ["Evening Rise", "opens to 6° east", 106],
    ])("detects its %s as the gap %s", (phase, _gap, longitude) => {
      const event = detectAt(longitude).find((candidate) =>
        candidate.tags.includes(phase),
      );

      expect(event?.description).toBe(`${name} ${phase}`);
      expect(event?.tags).toContain(tag);
      expect(event?.start).toStrictEqual(minute);
    });

    it("returns no events when the gap is constant and far from the threshold", () => {
      expect(detectAt(50, 0.1)).toStrictEqual([]);
    });
  });

  describe("conjunctions", () => {
    const minute = moment.utc("2025-03-23T01:00:00.000Z");

    // Each planet meets the Sun at 100° on the minute, from the side its step sets.
    it.each([
      [
        "venus",
        "as it retrogrades west across the Sun",
        -0.05,
        "♀️🌑☌ Venus Inferior Conjunction",
      ],
      [
        "mercury",
        "as it passes east behind the Sun",
        0.3,
        "☿🌕☌ Mercury Superior Conjunction",
      ],
      ["mars", "as the Sun overtakes it", 0.03, "♂️🌕☌ Mars Solar Conjunction"],
    ] as const)(
      "detects the conjunction of %s %s",
      (planet, _direction, step, summary) => {
        const events = detectPhases(planet, minute, {
          planet: createMockEphemeris(minute, {
            distance: 0.3,
            illumination: 1,
            longitude: 100,
            step,
          }),
          sun: createMockEphemeris(minute, {
            distance: 1,
            illumination: 100,
            longitude: 100,
          }),
        });

        expect(events.map((event) => event.summary)).toStrictEqual([summary]);
      },
    );
  });
});
