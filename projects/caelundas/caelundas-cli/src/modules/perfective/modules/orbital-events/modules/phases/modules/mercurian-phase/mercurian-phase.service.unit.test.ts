import moment from "moment-timezone";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ProgressiveUtilitiesService } from "../../../../../../../progressive-utilities/progressive-utilities.service";
import { symbolByMercurianPhase } from "../../../../../../symbol-perfective.constants";
import {
  MERCURY_EVENING_VISIBILITY_DESCRIPTION,
  MERCURY_MORNING_VISIBILITY_DESCRIPTION,
} from "../../phases.constants";
import { PhaseCalculationService } from "../phase-calculation/phase-calculation.service";

import { MercurianPhaseService } from "./mercurian-phase.service";

import type { DetectedCalendarEvent } from "../../../../../../../calendar-events/calendar-events.types";
import type { PhaseParameters } from "../../phases.types";
import type { createMock } from "@golevelup/ts-vitest";

const createTimestamp = (): moment.Moment =>
  moment.utc("2024-01-20T06:00:00.000Z");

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
    "2024-01-20T01:00:00-05:00",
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

describe(MercurianPhaseService, () => {
  let service: MercurianPhaseService;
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
      MercurianPhaseService,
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
      MercurianPhaseService,
      testingModuleOptions,
    );

    expect(instance).toBeInstanceOf(MercurianPhaseService);
  });

  describe("buildMercurianPhaseEvent", () => {
    it("builds expected Mercury phase event metadata", () => {
      const timestamp = createTimestamp();

      const event = service.buildMercurianPhaseEvent({
        phase: "morning rise",
        timestamp,
      });

      expect(event.summary).toBe(
        `☿${symbolByMercurianPhase["morning rise"]} Mercury Morning Rise`,
      );
      expect(event.description).toBe("Mercury Morning Rise");
      expect(event.start).toStrictEqual(timestamp);
      expect(event.end).toStrictEqual(timestamp);
      expect(event.tags).toContain("Mercurian");
      expect(event.tags).toContain("Morning Rise");
    });
  });

  describe("getMercurianPhaseEvents", () => {
    it("emits all eight Mercury events when all checks pass", () => {
      phaseCalculationService.isMorningRise.mockReturnValue(true);
      phaseCalculationService.isWesternBrightest.mockReturnValue(true);
      phaseCalculationService.isWesternElongation.mockReturnValue(true);
      phaseCalculationService.isMorningSet.mockReturnValue(true);
      phaseCalculationService.isEveningRise.mockReturnValue(true);
      phaseCalculationService.isEasternElongation.mockReturnValue(true);
      phaseCalculationService.isEasternBrightest.mockReturnValue(true);
      phaseCalculationService.isEveningSet.mockReturnValue(true);

      const timestamp = createTimestamp();

      const events = service.getMercurianPhaseEvents({
        mercuryCoordinateEphemeris: {},
        mercuryIlluminationEphemeris: {},
        minute: timestamp,
        sunCoordinateEphemeris: {},
      });

      expect(events).toHaveLength(8);
      expect(events.map((event) => event.description)).toStrictEqual(
        expect.arrayContaining([
          "Mercury Morning Rise",
          "Mercury Western Brightest",
          "Mercury Western Elongation",
          "Mercury Morning Set",
          "Mercury Evening Rise",
          "Mercury Eastern Elongation",
          "Mercury Eastern Brightest",
          "Mercury Evening Set",
        ]),
      );
    });

    it("emits the superior and inferior conjunctions as Mercury crosses the Sun", () => {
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

      const events = service.getMercurianPhaseEvents({
        mercuryCoordinateEphemeris: {},
        mercuryIlluminationEphemeris: {},
        minute: createTimestamp(),
        sunCoordinateEphemeris: {},
      });

      expect(
        events.map(({ summary, tags }) => [summary, tags.at(-1)]),
      ).toStrictEqual([
        ["☿🌑☌ Mercury Inferior Conjunction", "Inferior Conjunction"],
        ["☿🌕☌ Mercury Superior Conjunction", "Superior Conjunction"],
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

      const events = service.getMercurianPhaseEvents({
        mercuryCoordinateEphemeris: {},
        mercuryIlluminationEphemeris: {},
        minute: timestamp,
        sunCoordinateEphemeris: {},
      });

      expect(events).toHaveLength(1);
      expect(events[0]?.description).toBe("Mercury Morning Rise");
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

      const events = service.getMercurianPhaseEvents({
        mercuryCoordinateEphemeris: {},
        mercuryIlluminationEphemeris: {},
        minute: timestamp,
        sunCoordinateEphemeris: {},
      });

      expect(events).toHaveLength(1);
      expect(events[0]?.description).toBe("Mercury Western Brightest");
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

      const events = service.getMercurianPhaseEvents({
        mercuryCoordinateEphemeris: {},
        mercuryIlluminationEphemeris: {},
        minute: timestamp,
        sunCoordinateEphemeris: {},
      });

      expect(events).toHaveLength(4);
      expect(events.map((event) => event.description)).toStrictEqual(
        expect.arrayContaining([
          "Mercury Evening Rise",
          "Mercury Eastern Elongation",
          "Mercury Eastern Brightest",
          "Mercury Evening Set",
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

      const events = service.getMercurianPhaseEvents({
        mercuryCoordinateEphemeris: {},
        mercuryIlluminationEphemeris: {},
        minute: timestamp,
        sunCoordinateEphemeris: {},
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

      const events = service.getMercurianPhaseEvents({
        mercuryCoordinateEphemeris: {},
        mercuryIlluminationEphemeris: {},
        minute: timestamp,
        sunCoordinateEphemeris: {},
      });

      expect(events).toHaveLength(4);
      expect(events.map((event) => event.description)).toStrictEqual(
        expect.arrayContaining([
          "Mercury Morning Rise",
          "Mercury Western Brightest",
          "Mercury Western Elongation",
          "Mercury Morning Set",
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

      const events = service.getMercurianPhaseEvents({
        mercuryCoordinateEphemeris: {},
        mercuryIlluminationEphemeris: {},
        minute: timestamp,
        sunCoordinateEphemeris: {},
      });

      expect(events).toHaveLength(4);
      expect(events.map((event) => event.description)).toStrictEqual(
        expect.arrayContaining([
          "Mercury Evening Rise",
          "Mercury Eastern Elongation",
          "Mercury Eastern Brightest",
          "Mercury Evening Set",
        ]),
      );
    });
  });

  describe("getMercurianPhaseProgressiveEvents", () => {
    it("creates mercurian morning visibility duration events", () => {
      const morningRise: DetectedCalendarEvent = {
        description: "Mercury Morning Rise",
        end: moment.utc("2024-01-01T00:00:00.000Z"),
        start: moment.utc("2024-01-01T00:00:00.000Z"),
        summary: "Mercury Morning Rise",
        tags: ["Planetary Phase", "Mercurian", "Morning Rise"],
      };
      const morningSet: DetectedCalendarEvent = {
        description: "Mercury Morning Set",
        end: moment.utc("2024-01-02T00:00:00.000Z"),
        start: moment.utc("2024-01-02T00:00:00.000Z"),
        summary: "Mercury Morning Set",
        tags: ["Planetary Phase", "Mercurian", "Morning Set"],
      };
      progressiveUtilitiesService.pairProgressiveEvents.mockReturnValue([
        [morningRise, morningSet],
      ]);

      const events = service.getMercurianMorningProgressiveEvents([
        morningRise,
        morningSet,
      ]);

      expect(events).toHaveLength(1);
      expect(events[0]?.description).toBe(
        MERCURY_MORNING_VISIBILITY_DESCRIPTION,
      );
      expect(events[0]?.start).toStrictEqual(morningRise.start);
      expect(events[0]?.end).toStrictEqual(morningSet.start);
    });

    it("creates mercurian evening visibility duration events", () => {
      const eveningRise: DetectedCalendarEvent = {
        description: "Mercury Evening Rise",
        end: moment.utc("2024-01-01T00:00:00.000Z"),
        start: moment.utc("2024-01-01T00:00:00.000Z"),
        summary: "Mercury Evening Rise",
        tags: ["Planetary Phase", "Mercurian", "Evening Rise"],
      };
      const eveningSet: DetectedCalendarEvent = {
        description: "Mercury Evening Set",
        end: moment.utc("2024-01-02T00:00:00.000Z"),
        start: moment.utc("2024-01-02T00:00:00.000Z"),
        summary: "Mercury Evening Set",
        tags: ["Planetary Phase", "Mercurian", "Evening Set"],
      };
      progressiveUtilitiesService.pairProgressiveEvents.mockReturnValue([
        [eveningRise, eveningSet],
      ]);

      const events = service.getMercurianEveningProgressiveEvents([
        eveningRise,
        eveningSet,
      ]);

      expect(events).toHaveLength(1);
      expect(events[0]?.description).toBe(
        MERCURY_EVENING_VISIBILITY_DESCRIPTION,
      );
      expect(events[0]?.start).toStrictEqual(eveningRise.start);
      expect(events[0]?.end).toStrictEqual(eveningSet.start);
    });
  });
});
