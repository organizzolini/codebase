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

  describe("getInnerPlanetPhaseEvents for Venus", () => {
    it("detects Venus Morning Set when angular gap closes through the threshold", () => {
      expect.hasAssertions(); // Venus west of Sun (morning sky), Venus moves faster than Sun so the gap

      // decreases from 6.05° (i=-1) to 6.0° (i=0) — crosses the 6° threshold ↓
      const currentMinute = moment.utc("2024-01-15T06:00:00.000Z");

      // Venus in morning sky configuration (western elongation)
      const venusEphemeris = createMockEphemeris(currentMinute, {
        distance: 0.7,
        illumination: 40,
        longitude: 94,
        step: 0.15, // Venus moves faster than Sun
      });

      const sunEphemeris = createMockEphemeris(currentMinute, {
        distance: 1,
        illumination: 100,
        longitude: 100,
        step: 0.1,
      });

      const events = service.getInnerPlanetPhaseEvents({
        illuminationEphemeris: venusEphemeris,
        minute: currentMinute,
        planet: venus,
        planetCoordinateEphemeris: venusEphemeris,
        sunCoordinateEphemeris: sunEphemeris,
      });

      const morningSetEvent = events.find((e) =>
        e.tags.includes("Morning Set"),
      );

      expect(morningSetEvent).toBeDefined();
      expect(morningSetEvent?.tags).toContain("Venusian");
      expect(morningSetEvent?.description).toBe("Venus Morning Set");
      expect(morningSetEvent?.start).toStrictEqual(currentMinute);
    });

    it("detects Venus Evening Rise when angular gap opens through the threshold", () => {
      expect.hasAssertions(); // Venus east of Sun (evening sky), Venus moves faster than Sun so the gap

      // grows from 5.95° (i=-1) to 6.0° (i=0) — crosses the 6° threshold ↑
      const currentMinute = moment.utc("2024-06-15T18:00:00.000Z");

      // Venus in evening sky configuration (eastern side)
      const venusEphemeris = createMockEphemeris(currentMinute, {
        distance: 0.7,
        illumination: 60,
        longitude: 106,
        step: 0.15, // Venus moves faster than Sun
      });

      const sunEphemeris = createMockEphemeris(currentMinute, {
        distance: 1,
        illumination: 100,
        longitude: 100,
        step: 0.1,
      });

      const events = service.getInnerPlanetPhaseEvents({
        illuminationEphemeris: venusEphemeris,
        minute: currentMinute,
        planet: venus,
        planetCoordinateEphemeris: venusEphemeris,
        sunCoordinateEphemeris: sunEphemeris,
      });

      const eveningRiseEvent = events.find((e) =>
        e.tags.includes("Evening Rise"),
      );

      expect(eveningRiseEvent).toBeDefined();
      expect(eveningRiseEvent?.tags).toContain("Venusian");
      expect(eveningRiseEvent?.description).toBe("Venus Evening Rise");
      expect(eveningRiseEvent?.start).toStrictEqual(currentMinute);
    });

    it("returns no events when the angular gap is constant and far from the threshold", () => {
      expect.hasAssertions(); // Same step rate for both bodies → constant angle, never crosses threshold

      const currentMinute = moment.utc("2024-03-15T12:00:00.000Z");

      const venusEphemeris = createMockEphemeris(currentMinute, {
        distance: 0.5,
        illumination: 50,
        longitude: 50,
        step: 0.1,
      });

      const sunEphemeris = createMockEphemeris(currentMinute, {
        distance: 1,
        illumination: 100,
        longitude: 100, // 50° gap — never changes
        step: 0.1,
      });

      const events = service.getInnerPlanetPhaseEvents({
        illuminationEphemeris: venusEphemeris,
        minute: currentMinute,
        planet: venus,
        planetCoordinateEphemeris: venusEphemeris,
        sunCoordinateEphemeris: sunEphemeris,
      });

      expect(events).toHaveLength(0);
    });
  });

  describe("getInnerPlanetPhaseEvents for Mercury", () => {
    it("detects Mercury Morning Set when the gap closes through the threshold", () => {
      expect.hasAssertions(); // Same geometry as Venus Morning Set — Mercury west of Sun, gap 6.05→6.0

      const currentMinute = moment.utc("2024-02-15T06:00:00.000Z");

      const mercuryEphemeris = createMockEphemeris(currentMinute, {
        distance: 0.6,
        illumination: 35,
        longitude: 94,
        step: 0.15,
      });

      const sunEphemeris = createMockEphemeris(currentMinute, {
        distance: 1,
        illumination: 100,
        longitude: 100,
        step: 0.1,
      });

      const events = service.getInnerPlanetPhaseEvents({
        illuminationEphemeris: mercuryEphemeris,
        minute: currentMinute,
        planet: mercury,
        planetCoordinateEphemeris: mercuryEphemeris,
        sunCoordinateEphemeris: sunEphemeris,
      });

      const morningSetEvent = events.find((e) =>
        e.tags.includes("Morning Set"),
      );

      expect(morningSetEvent).toBeDefined();
      expect(morningSetEvent?.tags).toContain("Mercurian");
      expect(morningSetEvent?.description).toBe("Mercury Morning Set");
      expect(morningSetEvent?.start).toStrictEqual(currentMinute);
    });

    it("detects Mercury Evening Rise when the gap opens through the threshold", () => {
      expect.hasAssertions(); // Mercury east of Sun, gap 5.95→6.0

      const currentMinute = moment.utc("2024-04-15T18:00:00.000Z");

      const mercuryEphemeris = createMockEphemeris(currentMinute, {
        distance: 0.8,
        illumination: 70,
        longitude: 106,
        step: 0.15,
      });

      const sunEphemeris = createMockEphemeris(currentMinute, {
        distance: 1,
        illumination: 100,
        longitude: 100,
        step: 0.1,
      });

      const events = service.getInnerPlanetPhaseEvents({
        illuminationEphemeris: mercuryEphemeris,
        minute: currentMinute,
        planet: mercury,
        planetCoordinateEphemeris: mercuryEphemeris,
        sunCoordinateEphemeris: sunEphemeris,
      });

      const eveningRiseEvent = events.find((e) =>
        e.tags.includes("Evening Rise"),
      );

      expect(eveningRiseEvent).toBeDefined();
      expect(eveningRiseEvent?.tags).toContain("Mercurian");
      expect(eveningRiseEvent?.description).toBe("Mercury Evening Rise");
      expect(eveningRiseEvent?.start).toStrictEqual(currentMinute);
    });

    it("returns no events when the angular gap is constant and far from the threshold", () => {
      const currentMinute = moment.utc("2024-05-15T12:00:00.000Z");

      const mercuryEphemeris = createMockEphemeris(currentMinute, {
        distance: 0.7,
        illumination: 55,
        longitude: 50,
        step: 0.1,
      });

      const sunEphemeris = createMockEphemeris(currentMinute, {
        distance: 1,
        illumination: 100,
        longitude: 100, // 50° gap — constant
        step: 0.1,
      });

      const events = service.getInnerPlanetPhaseEvents({
        illuminationEphemeris: mercuryEphemeris,
        minute: currentMinute,
        planet: mercury,
        planetCoordinateEphemeris: mercuryEphemeris,
        sunCoordinateEphemeris: sunEphemeris,
      });

      expect(events).toHaveLength(0);
    });
  });

  describe("getMartianPhaseEvents", () => {
    it("detects Mars Morning Set when the gap closes through the threshold", () => {
      expect.hasAssertions(); // Mars west of Sun, gap 6.05→6.0

      const currentMinute = moment.utc("2024-06-01T06:00:00.000Z");

      const marsEphemeris = createMockEphemeris(currentMinute, {
        distance: 1.5,
        illumination: 92,
        longitude: 94,
        step: 0.15,
      });

      const sunEphemeris = createMockEphemeris(currentMinute, {
        distance: 1,
        illumination: 100,
        longitude: 100,
        step: 0.1,
      });

      const events = service.getMartianPhaseEvents({
        marsCoordinateEphemeris: marsEphemeris,
        marsIlluminationEphemeris: marsEphemeris,
        minute: currentMinute,
        sunCoordinateEphemeris: sunEphemeris,
      });

      const morningSetEvent = events.find((e) =>
        e.tags.includes("Morning Set"),
      );

      expect(morningSetEvent).toBeDefined();
      expect(morningSetEvent?.tags).toContain("Martian");
      expect(morningSetEvent?.description).toBe("Mars Morning Set");
      expect(morningSetEvent?.start).toStrictEqual(currentMinute);
    });

    it("detects Mars Evening Rise when the gap opens through the threshold", () => {
      expect.hasAssertions(); // Mars east of Sun, gap 5.95→6.0

      const currentMinute = moment.utc("2024-08-01T18:00:00.000Z");

      const marsEphemeris = createMockEphemeris(currentMinute, {
        distance: 2,
        illumination: 88,
        longitude: 106,
        step: 0.15,
      });

      const sunEphemeris = createMockEphemeris(currentMinute, {
        distance: 1,
        illumination: 100,
        longitude: 100,
        step: 0.1,
      });

      const events = service.getMartianPhaseEvents({
        marsCoordinateEphemeris: marsEphemeris,
        marsIlluminationEphemeris: marsEphemeris,
        minute: currentMinute,
        sunCoordinateEphemeris: sunEphemeris,
      });

      const eveningRiseEvent = events.find((e) =>
        e.tags.includes("Evening Rise"),
      );

      expect(eveningRiseEvent).toBeDefined();
      expect(eveningRiseEvent?.tags).toContain("Martian");
      expect(eveningRiseEvent?.description).toBe("Mars Evening Rise");
      expect(eveningRiseEvent?.start).toStrictEqual(currentMinute);
    });

    it("returns no events when the angular gap is constant and far from the threshold", () => {
      const currentMinute = moment.utc("2024-09-15T12:00:00.000Z");

      const marsEphemeris = createMockEphemeris(currentMinute, {
        distance: 1.8,
        illumination: 90,
        longitude: 50,
        step: 0.1,
      });

      const sunEphemeris = createMockEphemeris(currentMinute, {
        distance: 1,
        illumination: 100,
        longitude: 100, // 50° gap — constant
        step: 0.1,
      });

      const events = service.getMartianPhaseEvents({
        marsCoordinateEphemeris: marsEphemeris,
        marsIlluminationEphemeris: marsEphemeris,
        minute: currentMinute,
        sunCoordinateEphemeris: sunEphemeris,
      });

      expect(events).toHaveLength(0);
    });
  });

  describe("conjunctions", () => {
    const currentMinute = moment.utc("2025-03-23T01:00:00.000Z");
    // Each planet meets the Sun at 100° on the minute, from the side its step sets.
    const sunEphemeris = createMockEphemeris(currentMinute, {
      distance: 1,
      illumination: 100,
      longitude: 100,
      step: 0.1,
    });
    const crossing = (step: number): ReturnType<typeof createMockEphemeris> =>
      createMockEphemeris(currentMinute, {
        distance: 0.3,
        illumination: 1,
        longitude: 100,
        step,
      });
    const summaries = (events: { summary: string }[]): string[] =>
      events.map(({ summary }) => summary);

    it("detects Venus's inferior conjunction as it retrogrades west across the Sun", () => {
      const venusEphemeris = crossing(-0.05);

      expect(
        summaries(
          service.getInnerPlanetPhaseEvents({
            illuminationEphemeris: venusEphemeris,
            minute: currentMinute,
            planet: venus,
            planetCoordinateEphemeris: venusEphemeris,
            sunCoordinateEphemeris: sunEphemeris,
          }),
        ),
      ).toStrictEqual(["♀️🌑☌ Venus Inferior Conjunction"]);
    });

    it("detects Mercury's superior conjunction as it passes east behind the Sun", () => {
      const mercuryEphemeris = crossing(0.3);

      expect(
        summaries(
          service.getInnerPlanetPhaseEvents({
            illuminationEphemeris: mercuryEphemeris,
            minute: currentMinute,
            planet: mercury,
            planetCoordinateEphemeris: mercuryEphemeris,
            sunCoordinateEphemeris: sunEphemeris,
          }),
        ),
      ).toStrictEqual(["☿🌕☌ Mercury Superior Conjunction"]);
    });

    it("detects Mars's solar conjunction as the Sun overtakes it", () => {
      const marsEphemeris = crossing(0.03);

      expect(
        summaries(
          service.getMartianPhaseEvents({
            marsCoordinateEphemeris: marsEphemeris,
            marsIlluminationEphemeris: marsEphemeris,
            minute: currentMinute,
            sunCoordinateEphemeris: sunEphemeris,
          }),
        ),
      ).toStrictEqual(["♂️🌕☌ Mars Solar Conjunction"]);
    });
  });
});
