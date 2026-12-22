import moment from "moment-timezone";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { symbolByMartianPhase } from "../../../../../../symbol-perfective.constants";
import { PhaseCalculationService } from "../phase-calculation/phase-calculation.service";

import { MartianPhaseService } from "./martian-phase.service";

import type { DetectedCalendarEvent } from "../../../../../../../calendar-events/calendar-events.types";
import type { PhaseParameters } from "../../phases.types";
import type { createMock } from "@golevelup/ts-vitest";

const createTimestamp = (): moment.Moment =>
  moment.utc("2024-06-01T06:00:00.000Z");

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
    "2024-06-01T02:00:00-04:00",
  );
  vi.mocked(phaseCalculationService.gatherPhaseParameters).mockReturnValue(
    createPhaseParameters(),
  );
  vi.mocked(phaseCalculationService.isEveningRise).mockReturnValue(false);
  vi.mocked(phaseCalculationService.isEveningSet).mockReturnValue(false);
  vi.mocked(phaseCalculationService.isMorningRise).mockReturnValue(false);
  vi.mocked(phaseCalculationService.isOpposition).mockReturnValue(false);
  vi.mocked(phaseCalculationService.isMorningSet).mockReturnValue(false);
  vi.mocked(phaseCalculationService.isWestwardConjunction).mockReturnValue(
    false,
  );
};

describe(MartianPhaseService, () => {
  let service: MartianPhaseService;
  let phaseCalculationService: ReturnType<
    typeof createMock<PhaseCalculationService>
  >;

  const testingModuleOptions = {
    mocks: [PhaseCalculationService],
  };

  beforeAll(async () => {
    const { instance, module } = await buildTestingModule(
      MartianPhaseService,
      testingModuleOptions,
    );

    service = instance;
    phaseCalculationService = await module.resolve(PhaseCalculationService);

    configurePhaseCalculationServiceMock(phaseCalculationService);
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      MartianPhaseService,
      testingModuleOptions,
    );

    expect(instance).toBeInstanceOf(MartianPhaseService);
  });

  describe("buildMartianPhaseEvent", () => {
    it("builds expected Mars phase event metadata", () => {
      const timestamp = createTimestamp();

      const event = service.buildMartianPhaseEvent({
        phase: "morning rise",
        timestamp,
      });

      expect(event.summary).toBe(
        `♂️${symbolByMartianPhase["morning rise"]} Mars Morning Rise`,
      );
      expect(event.description).toBe("Mars Morning Rise");
      expect(event.start).toStrictEqual(timestamp);
      expect(event.end).toStrictEqual(timestamp);
      expect(event.tags).toContain("Martian");
      expect(event.tags).toContain("Morning Rise");
    });
  });

  describe("getMartianPhaseEvents", () => {
    it("emits Mars's solar conjunction as it crosses the Sun westward", () => {
      phaseCalculationService.isWestwardConjunction.mockReturnValueOnce(true);

      const events = service.getMartianPhaseEvents({
        marsCoordinateEphemeris: {},
        marsIlluminationEphemeris: {},
        minute: createTimestamp(),
        sunCoordinateEphemeris: {},
      });

      expect(
        events.map(({ summary, tags }) => [summary, tags.at(-1)]),
      ).toStrictEqual([["♂️🌕☌ Mars Solar Conjunction", "Solar Conjunction"]]);
    });

    it("emits rise/set Mars events when all checks pass", () => {
      phaseCalculationService.isMorningRise.mockReturnValue(true);
      phaseCalculationService.isMorningSet.mockReturnValue(true);
      phaseCalculationService.isEveningRise.mockReturnValue(true);
      phaseCalculationService.isEveningSet.mockReturnValue(true);

      const timestamp = createTimestamp();

      const events = service.getMartianPhaseEvents({
        marsCoordinateEphemeris: {},
        marsIlluminationEphemeris: {},
        minute: timestamp,
        sunCoordinateEphemeris: {},
      });

      expect(events).toHaveLength(4);
      expect(events.map((event) => event.description)).toStrictEqual(
        expect.arrayContaining([
          "Mars Morning Rise",
          "Mars Morning Set",
          "Mars Evening Rise",
          "Mars Evening Set",
        ]),
      );
    });

    it("emits only morning rise when morning rise is true and others are false", () => {
      phaseCalculationService.isMorningRise.mockReturnValue(true);
      phaseCalculationService.isMorningSet.mockReturnValue(false);
      phaseCalculationService.isEveningRise.mockReturnValue(false);
      phaseCalculationService.isEveningSet.mockReturnValue(false);

      const timestamp = createTimestamp();

      const events = service.getMartianPhaseEvents({
        marsCoordinateEphemeris: {},
        marsIlluminationEphemeris: {},
        minute: timestamp,
        sunCoordinateEphemeris: {},
      });

      expect(events).toHaveLength(1);
      expect(events[0]?.description).toBe("Mars Morning Rise");
    });

    it("emits only morning set when morning set is true and others are false", () => {
      phaseCalculationService.isMorningRise.mockReturnValue(false);
      phaseCalculationService.isMorningSet.mockReturnValue(true);
      phaseCalculationService.isEveningRise.mockReturnValue(false);
      phaseCalculationService.isEveningSet.mockReturnValue(false);

      const timestamp = createTimestamp();

      const events = service.getMartianPhaseEvents({
        marsCoordinateEphemeris: {},
        marsIlluminationEphemeris: {},
        minute: timestamp,
        sunCoordinateEphemeris: {},
      });

      expect(events).toHaveLength(1);
      expect(events[0]?.description).toBe("Mars Morning Set");
    });

    it("emits only evening rise when evening rise is true and others are false", () => {
      phaseCalculationService.isMorningRise.mockReturnValue(false);
      phaseCalculationService.isMorningSet.mockReturnValue(false);
      phaseCalculationService.isEveningRise.mockReturnValue(true);
      phaseCalculationService.isEveningSet.mockReturnValue(false);

      const timestamp = createTimestamp();

      const events = service.getMartianPhaseEvents({
        marsCoordinateEphemeris: {},
        marsIlluminationEphemeris: {},
        minute: timestamp,
        sunCoordinateEphemeris: {},
      });

      expect(events).toHaveLength(1);
      expect(events[0]?.description).toBe("Mars Evening Rise");
    });

    it("emits only evening set when evening set is true and others are false", () => {
      phaseCalculationService.isMorningRise.mockReturnValue(false);
      phaseCalculationService.isMorningSet.mockReturnValue(false);
      phaseCalculationService.isEveningRise.mockReturnValue(false);
      phaseCalculationService.isEveningSet.mockReturnValue(true);

      const timestamp = createTimestamp();

      const events = service.getMartianPhaseEvents({
        marsCoordinateEphemeris: {},
        marsIlluminationEphemeris: {},
        minute: timestamp,
        sunCoordinateEphemeris: {},
      });

      expect(events).toHaveLength(1);
      expect(events[0]?.description).toBe("Mars Evening Set");
    });

    it("emits Mars's solar opposition, tagged like a phase of the planet", () => {
      phaseCalculationService.isMorningRise.mockReturnValue(false);
      phaseCalculationService.isMorningSet.mockReturnValue(false);
      phaseCalculationService.isEveningRise.mockReturnValue(false);
      phaseCalculationService.isEveningSet.mockReturnValue(false);
      phaseCalculationService.isOpposition.mockReturnValueOnce(true);

      const [event] = service.getMartianPhaseEvents({
        marsCoordinateEphemeris: {},
        marsIlluminationEphemeris: {},
        minute: createTimestamp(),
        sunCoordinateEphemeris: {},
      });

      expect(event?.description).toBe("Mars Solar Opposition");
      expect(event?.summary).toBe(
        `♂️${symbolByMartianPhase["solar opposition"]} Mars Solar Opposition`,
      );
      expect(event?.tags).toStrictEqual([
        "Astronomy",
        "Astrology",
        "Planetary Phase",
        "Martian",
        "Solar Opposition",
      ]);
    });

    it("emits no events when all visibility checks are false", () => {
      phaseCalculationService.isMorningRise.mockReturnValue(false);
      phaseCalculationService.isMorningSet.mockReturnValue(false);
      phaseCalculationService.isEveningRise.mockReturnValue(false);
      phaseCalculationService.isEveningSet.mockReturnValue(false);

      const timestamp = createTimestamp();

      const events = service.getMartianPhaseEvents({
        marsCoordinateEphemeris: {},
        marsIlluminationEphemeris: {},
        minute: timestamp,
        sunCoordinateEphemeris: {},
      });

      expect(events).toHaveLength(0);
    });

    it("emits morning rise and set when both are true and evening is false", () => {
      phaseCalculationService.isMorningRise.mockReturnValue(true);
      phaseCalculationService.isMorningSet.mockReturnValue(true);
      phaseCalculationService.isEveningRise.mockReturnValue(false);
      phaseCalculationService.isEveningSet.mockReturnValue(false);

      const timestamp = createTimestamp();

      const events = service.getMartianPhaseEvents({
        marsCoordinateEphemeris: {},
        marsIlluminationEphemeris: {},
        minute: timestamp,
        sunCoordinateEphemeris: {},
      });

      expect(events).toHaveLength(2);
      expect(events.map((event) => event.description)).toStrictEqual(
        expect.arrayContaining(["Mars Morning Rise", "Mars Morning Set"]),
      );
    });

    it("emits evening rise and set when both are true and morning is false", () => {
      phaseCalculationService.isMorningRise.mockReturnValue(false);
      phaseCalculationService.isMorningSet.mockReturnValue(false);
      phaseCalculationService.isEveningRise.mockReturnValue(true);
      phaseCalculationService.isEveningSet.mockReturnValue(true);

      const timestamp = createTimestamp();

      const events = service.getMartianPhaseEvents({
        marsCoordinateEphemeris: {},
        marsIlluminationEphemeris: {},
        minute: timestamp,
        sunCoordinateEphemeris: {},
      });

      expect(events).toHaveLength(2);
      expect(events.map((event) => event.description)).toStrictEqual(
        expect.arrayContaining(["Mars Evening Rise", "Mars Evening Set"]),
      );
    });
  });
});
