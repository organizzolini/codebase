import moment from "moment-timezone";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ProgressiveUtilitiesService } from "../../../../../../../progressive-utilities/progressive-utilities.service";
import { symbolByVenusianPhase } from "../../../../../../symbol-perfective.constants";
import {
  VENUS_EVENING_VISIBILITY_DESCRIPTION,
  VENUS_MORNING_VISIBILITY_DESCRIPTION,
} from "../../phases.constants";
import { PhaseCalculationService } from "../phase-calculation/phase-calculation.service";

import { VenusianPhaseService } from "./venusian-phase.service";

import type { DetectedCalendarEvent } from "../../../../../../../calendar-events/calendar-events.types";
import type { PhaseParameters } from "../../phases.types";
import type { createMock } from "@golevelup/ts-vitest";

const createTimestamp = (): moment.Moment =>
  moment.utc("2024-01-15T06:00:00.000Z");

const createPhaseParameters = (): PhaseParameters => ({
  currentLatitudePlanet: 0,
  currentLatitudeSun: 0,
  currentLongitudePlanet: 100,
  currentLongitudeSun: 90,
  currentMagnitude: -1,
  currentPhaseAngle: 90,
  nextLatitudePlanet: 0,
  nextLatitudeSun: 0,
  nextLongitudePlanet: 101,
  nextLongitudeSun: 91,
  nextMagnitudes: [-1, -1],
  previousLatitudePlanet: 0,
  previousLatitudeSun: 0,
  previousLongitudePlanet: 99,
  previousLongitudeSun: 89,
  previousMagnitudes: [-1, -1],
});

const configurePhaseCalculationServiceMock = (
  phaseCalculationService: ReturnType<
    typeof createMock<PhaseCalculationService>
  >,
): void => {
  vi.mocked(phaseCalculationService.filterByTag).mockImplementation(
    (events: DetectedCalendarEvent[], tag: string) =>
      events.filter((event) => event.tags.includes(tag)),
  );
  vi.mocked(phaseCalculationService.formatTimeZoneIso).mockReturnValue(
    "2024-01-15T01:00:00-05:00",
  );
  vi.mocked(phaseCalculationService.gatherPhaseParameters).mockReturnValue(
    createPhaseParameters(),
  );
  vi.mocked(phaseCalculationService.isEasternBrightest).mockReturnValue(false);
  vi.mocked(phaseCalculationService.isEasternElongation).mockReturnValue(false);
  vi.mocked(phaseCalculationService.isEveningRise).mockReturnValue(false);
  vi.mocked(phaseCalculationService.isEveningSet).mockReturnValue(false);
  vi.mocked(phaseCalculationService.isMorningRise).mockReturnValue(false);
  vi.mocked(phaseCalculationService.isMorningSet).mockReturnValue(false);
  vi.mocked(phaseCalculationService.isEastwardConjunction).mockReturnValue(
    false,
  );
  vi.mocked(phaseCalculationService.isWestwardConjunction).mockReturnValue(
    false,
  );
  vi.mocked(phaseCalculationService.isWesternBrightest).mockReturnValue(false);
  vi.mocked(phaseCalculationService.isWesternElongation).mockReturnValue(false);
};

const configureProgressiveUtilitiesMock = (
  progressiveUtilities: ReturnType<
    typeof createMock<ProgressiveUtilitiesService>
  >,
): void => {
  vi.mocked(progressiveUtilities.pairProgressiveEvents).mockReturnValue([]);
};

describe(VenusianPhaseService, () => {
  let service: VenusianPhaseService;
  let phaseCalculationService: ReturnType<
    typeof createMock<PhaseCalculationService>
  >;
  let progressiveUtilitiesService: ReturnType<
    typeof createMock<ProgressiveUtilitiesService>
  >;

  const testingModuleOptions = {
    mocks: [PhaseCalculationService, ProgressiveUtilitiesService],
  };

  beforeAll(async () => {
    const { instance, module } = await buildTestingModule(
      VenusianPhaseService,
      testingModuleOptions,
    );

    service = instance;
    phaseCalculationService = await module.resolve(PhaseCalculationService);
    progressiveUtilitiesService = await module.resolve(
      ProgressiveUtilitiesService,
    );

    configurePhaseCalculationServiceMock(phaseCalculationService);
    configureProgressiveUtilitiesMock(progressiveUtilitiesService);
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      VenusianPhaseService,
      testingModuleOptions,
    );

    expect(instance).toBeInstanceOf(VenusianPhaseService);
  });

  describe("buildVenusianPhaseEvent", () => {
    it("builds expected Venus phase event metadata", () => {
      const timestamp = createTimestamp();

      const event = service.buildVenusianPhaseEvent({
        phase: "morning rise",
        timestamp,
      });

      expect(event.summary).toBe(
        `♀️${symbolByVenusianPhase["morning rise"]} Venus Morning Rise`,
      );
      expect(event.description).toBe("Venus Morning Rise");
      expect(event.start).toStrictEqual(timestamp);
      expect(event.end).toStrictEqual(timestamp);
      expect(event.tags).toContain("Venusian");
      expect(event.tags).toContain("Morning Rise");
    });
  });

  describe("getVenusianPhaseEvents", () => {
    it("emits all eight Venus events when all checks pass", () => {
      phaseCalculationService.isMorningRise.mockReturnValue(true);
      phaseCalculationService.isWesternBrightest.mockReturnValue(true);
      phaseCalculationService.isWesternElongation.mockReturnValue(true);
      phaseCalculationService.isMorningSet.mockReturnValue(true);
      phaseCalculationService.isEveningRise.mockReturnValue(true);
      phaseCalculationService.isEasternElongation.mockReturnValue(true);
      phaseCalculationService.isEasternBrightest.mockReturnValue(true);
      phaseCalculationService.isEveningSet.mockReturnValue(true);

      const timestamp = createTimestamp();

      const events = service.getVenusianPhaseEvents({
        minute: timestamp,
        sunCoordinateEphemeris: {},
        venusCoordinateEphemeris: {},
        venusIlluminationEphemeris: {},
      });

      expect(events).toHaveLength(8);
      expect(events.map((event) => event.description)).toStrictEqual(
        expect.arrayContaining([
          "Venus Morning Rise",
          "Venus Western Brightest",
          "Venus Western Elongation",
          "Venus Morning Set",
          "Venus Evening Rise",
          "Venus Eastern Elongation",
          "Venus Eastern Brightest",
          "Venus Evening Set",
        ]),
      );
    });

    it("emits the superior and inferior conjunctions as Venus crosses the Sun", () => {
      phaseCalculationService.isMorningRise.mockReturnValue(false);
      phaseCalculationService.isWesternBrightest.mockReturnValue(false);
      phaseCalculationService.isWesternElongation.mockReturnValue(false);
      phaseCalculationService.isMorningSet.mockReturnValue(false);
      phaseCalculationService.isEveningRise.mockReturnValue(false);
      phaseCalculationService.isEasternElongation.mockReturnValue(false);
      phaseCalculationService.isEasternBrightest.mockReturnValue(false);
      phaseCalculationService.isEveningSet.mockReturnValue(false);
      phaseCalculationService.isEastwardConjunction.mockReturnValueOnce(true);
      phaseCalculationService.isWestwardConjunction.mockReturnValueOnce(true);

      const events = service.getVenusianPhaseEvents({
        minute: createTimestamp(),
        sunCoordinateEphemeris: {},
        venusCoordinateEphemeris: {},
        venusIlluminationEphemeris: {},
      });

      expect(
        events.map(({ summary, tags }) => [summary, tags.at(-1)]),
      ).toStrictEqual([
        ["♀️🌑☌ Venus Inferior Conjunction", "Inferior Conjunction"],
        ["♀️🌕☌ Venus Superior Conjunction", "Superior Conjunction"],
      ]);
    });

    it("emits only morning rise when only morning rise is true", () => {
      phaseCalculationService.isMorningRise.mockReturnValue(true);
      phaseCalculationService.isWesternBrightest.mockReturnValue(false);
      phaseCalculationService.isWesternElongation.mockReturnValue(false);
      phaseCalculationService.isMorningSet.mockReturnValue(false);
      phaseCalculationService.isEveningRise.mockReturnValue(false);
      phaseCalculationService.isEasternElongation.mockReturnValue(false);
      phaseCalculationService.isEasternBrightest.mockReturnValue(false);
      phaseCalculationService.isEveningSet.mockReturnValue(false);

      const timestamp = createTimestamp();

      const events = service.getVenusianPhaseEvents({
        minute: timestamp,
        sunCoordinateEphemeris: {},
        venusCoordinateEphemeris: {},
        venusIlluminationEphemeris: {},
      });

      expect(events).toHaveLength(1);
      expect(events[0]?.description).toBe("Venus Morning Rise");
    });

    it("emits only western brightest when only western brightest is true", () => {
      phaseCalculationService.isMorningRise.mockReturnValue(false);
      phaseCalculationService.isWesternBrightest.mockReturnValue(true);
      phaseCalculationService.isWesternElongation.mockReturnValue(false);
      phaseCalculationService.isMorningSet.mockReturnValue(false);
      phaseCalculationService.isEveningRise.mockReturnValue(false);
      phaseCalculationService.isEasternElongation.mockReturnValue(false);
      phaseCalculationService.isEasternBrightest.mockReturnValue(false);
      phaseCalculationService.isEveningSet.mockReturnValue(false);

      const timestamp = createTimestamp();

      const events = service.getVenusianPhaseEvents({
        minute: timestamp,
        sunCoordinateEphemeris: {},
        venusCoordinateEphemeris: {},
        venusIlluminationEphemeris: {},
      });

      expect(events).toHaveLength(1);
      expect(events[0]?.description).toBe("Venus Western Brightest");
    });

    it("emits only evening events when only evening conditions are true", () => {
      phaseCalculationService.isMorningRise.mockReturnValue(false);
      phaseCalculationService.isWesternBrightest.mockReturnValue(false);
      phaseCalculationService.isWesternElongation.mockReturnValue(false);
      phaseCalculationService.isMorningSet.mockReturnValue(false);
      phaseCalculationService.isEveningRise.mockReturnValue(true);
      phaseCalculationService.isEasternElongation.mockReturnValue(true);
      phaseCalculationService.isEasternBrightest.mockReturnValue(true);
      phaseCalculationService.isEveningSet.mockReturnValue(true);

      const timestamp = createTimestamp();

      const events = service.getVenusianPhaseEvents({
        minute: timestamp,
        sunCoordinateEphemeris: {},
        venusCoordinateEphemeris: {},
        venusIlluminationEphemeris: {},
      });

      expect(events).toHaveLength(4);
      expect(events.map((event) => event.description)).toStrictEqual(
        expect.arrayContaining([
          "Venus Evening Rise",
          "Venus Eastern Elongation",
          "Venus Eastern Brightest",
          "Venus Evening Set",
        ]),
      );
    });

    it("emits no events when all visibility checks are false", () => {
      phaseCalculationService.isMorningRise.mockReturnValue(false);
      phaseCalculationService.isWesternBrightest.mockReturnValue(false);
      phaseCalculationService.isWesternElongation.mockReturnValue(false);
      phaseCalculationService.isMorningSet.mockReturnValue(false);
      phaseCalculationService.isEveningRise.mockReturnValue(false);
      phaseCalculationService.isEasternElongation.mockReturnValue(false);
      phaseCalculationService.isEasternBrightest.mockReturnValue(false);
      phaseCalculationService.isEveningSet.mockReturnValue(false);

      const timestamp = createTimestamp();

      const events = service.getVenusianPhaseEvents({
        minute: timestamp,
        sunCoordinateEphemeris: {},
        venusCoordinateEphemeris: {},
        venusIlluminationEphemeris: {},
      });

      expect(events).toHaveLength(0);
    });

    it("emits western sequence when all western events are true", () => {
      phaseCalculationService.isMorningRise.mockReturnValue(true);
      phaseCalculationService.isWesternBrightest.mockReturnValue(true);
      phaseCalculationService.isWesternElongation.mockReturnValue(true);
      phaseCalculationService.isMorningSet.mockReturnValue(true);
      phaseCalculationService.isEveningRise.mockReturnValue(false);
      phaseCalculationService.isEasternElongation.mockReturnValue(false);
      phaseCalculationService.isEasternBrightest.mockReturnValue(false);
      phaseCalculationService.isEveningSet.mockReturnValue(false);

      const timestamp = createTimestamp();

      const events = service.getVenusianPhaseEvents({
        minute: timestamp,
        sunCoordinateEphemeris: {},
        venusCoordinateEphemeris: {},
        venusIlluminationEphemeris: {},
      });

      expect(events).toHaveLength(4);
      expect(events.map((event) => event.description)).toStrictEqual(
        expect.arrayContaining([
          "Venus Morning Rise",
          "Venus Western Brightest",
          "Venus Western Elongation",
          "Venus Morning Set",
        ]),
      );
    });

    it("emits eastern sequence when all eastern events are true", () => {
      phaseCalculationService.isMorningRise.mockReturnValue(false);
      phaseCalculationService.isWesternBrightest.mockReturnValue(false);
      phaseCalculationService.isWesternElongation.mockReturnValue(false);
      phaseCalculationService.isMorningSet.mockReturnValue(false);
      phaseCalculationService.isEveningRise.mockReturnValue(true);
      phaseCalculationService.isEasternElongation.mockReturnValue(true);
      phaseCalculationService.isEasternBrightest.mockReturnValue(true);
      phaseCalculationService.isEveningSet.mockReturnValue(true);

      const timestamp = createTimestamp();

      const events = service.getVenusianPhaseEvents({
        minute: timestamp,
        sunCoordinateEphemeris: {},
        venusCoordinateEphemeris: {},
        venusIlluminationEphemeris: {},
      });

      expect(events).toHaveLength(4);
      expect(events.map((event) => event.description)).toStrictEqual(
        expect.arrayContaining([
          "Venus Evening Rise",
          "Venus Eastern Elongation",
          "Venus Eastern Brightest",
          "Venus Evening Set",
        ]),
      );
    });
  });

  describe("getVenusianPhaseProgressiveEvents", () => {
    it("creates venusian morning visibility duration events", () => {
      const morningRise: DetectedCalendarEvent = {
        description: "Venus Morning Rise",
        end: moment.utc("2024-01-01T00:00:00.000Z"),
        start: moment.utc("2024-01-01T00:00:00.000Z"),
        summary: "Venus Morning Rise",
        tags: ["Planetary Phase", "Venusian", "Morning Rise"],
      };
      const morningSet: DetectedCalendarEvent = {
        description: "Venus Morning Set",
        end: moment.utc("2024-01-02T00:00:00.000Z"),
        start: moment.utc("2024-01-02T00:00:00.000Z"),
        summary: "Venus Morning Set",
        tags: ["Planetary Phase", "Venusian", "Morning Set"],
      };
      progressiveUtilitiesService.pairProgressiveEvents.mockReturnValue([
        [morningRise, morningSet],
      ]);

      const events = service.getVenusianMorningProgressiveEvents([
        morningRise,
        morningSet,
      ]);

      expect(events).toHaveLength(1);
      expect(events[0]?.description).toBe(VENUS_MORNING_VISIBILITY_DESCRIPTION);
      expect(events[0]?.start).toStrictEqual(morningRise.start);
      expect(events[0]?.end).toStrictEqual(morningSet.start);
    });

    it("creates venusian evening visibility duration events", () => {
      const eveningRise: DetectedCalendarEvent = {
        description: "Venus Evening Rise",
        end: moment.utc("2024-01-01T00:00:00.000Z"),
        start: moment.utc("2024-01-01T00:00:00.000Z"),
        summary: "Venus Evening Rise",
        tags: ["Planetary Phase", "Venusian", "Evening Rise"],
      };
      const eveningSet: DetectedCalendarEvent = {
        description: "Venus Evening Set",
        end: moment.utc("2024-01-02T00:00:00.000Z"),
        start: moment.utc("2024-01-02T00:00:00.000Z"),
        summary: "Venus Evening Set",
        tags: ["Planetary Phase", "Venusian", "Evening Set"],
      };
      progressiveUtilitiesService.pairProgressiveEvents.mockReturnValue([
        [eveningRise, eveningSet],
      ]);

      const events = service.getVenusianEveningProgressiveEvents([
        eveningRise,
        eveningSet,
      ]);

      expect(events).toHaveLength(1);
      expect(events[0]?.description).toBe(VENUS_EVENING_VISIBILITY_DESCRIPTION);
      expect(events[0]?.start).toStrictEqual(eveningRise.start);
      expect(events[0]?.end).toStrictEqual(eveningSet.start);
    });
  });
});
