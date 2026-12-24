import moment from "moment-timezone";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { azimuthElevationBodies } from "../ephemeris/ephemeris.constants";
import { EphemerisService } from "../ephemeris/ephemeris.service";
import { bodies } from "../ephemeris/modules/ephemeris-constants/symbol-ephemeris.constants";

import { AspectsService } from "./modules/aspects/aspects.service";
import { DeclinationAspectsService } from "./modules/aspects/modules/declination-aspects/declination-aspects.service";
import { DailyCyclesService } from "./modules/daily-cycles/daily-cycles.service";
import { DatetimeService } from "./modules/datetime/datetime.service";
import { EclipsesService } from "./modules/eclipses/eclipses.service";
import { AnnualSolarCycleService } from "./modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle.service";
import { IngressesService } from "./modules/orbital-events/modules/ingresses/ingresses.service";
import { MonthlyLunarCycleService } from "./modules/orbital-events/modules/monthly-lunar-cycle/monthly-lunar-cycle.service";
import { PhasesService } from "./modules/orbital-events/modules/phases/phases.service";
import { RetrogradesService } from "./modules/orbital-events/modules/retrogrades/retrogrades.service";
import { OrbitalEventsService } from "./modules/orbital-events/orbital-events.service";
import { TwilightsService } from "./modules/twilights/twilights.service";
import { detectorFamilies } from "./perfective.constants";
import { PerfectiveService } from "./perfective.service";

import type { DetectedCalendarEvent } from "../calendar-events/calendar-events.types";
import type { Ephemerides, EphemerisNeeds } from "../ephemeris/ephemeris.types";
import type { Input } from "../input/input.types";
import type { AspectBodies } from "./modules/aspects/aspects.types";
import type {
  MartianPhaseEventArguments,
  MercurianPhaseEventArguments,
  VenusianPhaseEventArguments,
} from "./modules/orbital-events/modules/phases/phases.types";
import type { DetectorFamily } from "./perfective.types";
import type { BuiltTestingModule } from "@codebase/testing/nestjs";
import type { Moment } from "moment-timezone";

const baseInput: Input = {
  end: moment.tz("2025-06-16", "America/New_York"),
  latitude: 39.9526,
  longitude: -75.1652,
  start: moment.tz("2025-06-15", "America/New_York"),
  timezone: "America/New_York",
};

const emptyEphemerides: Ephemerides = {
  azimuthElevationEphemerisByBody: { moon: {}, sun: {} },
  coordinateEphemerisByBody: {
    mars: {},
    mercury: {},
    moon: {},
    sun: {},
    venus: {},
  },
  distanceEphemerisByBody: { moon: {}, sun: {} },
  illuminationEphemerisByBody: { mars: {}, mercury: {}, venus: {} },
};

describe(PerfectiveService, () => {
  let service: PerfectiveService;
  let mockLoggerService: BuiltTestingModule<PerfectiveService>["logger"];

  const datetimeMock = {
    generateDates:
      vi.fn<
        (start: Moment, end: Moment, timezone: string) => Iterable<Moment>
      >(),
    generateMinutes: vi.fn<(start: Moment, end: Moment) => Iterable<Moment>>(),
  };
  const ephemerisAggMock = {
    getEphemerides: vi.fn<EphemerisService["getEphemerides"]>(),
  };
  const aspectsMock = {
    detect: vi.fn<AspectsService["detect"]>(),
    seed: vi.fn<AspectsService["seed"]>(() => []),
  };
  const declinationAspectsMock = {
    detect: vi.fn<DeclinationAspectsService["detect"]>(() => []),
  };
  const eclipsesMock = { detect: vi.fn<EclipsesService["detect"]>() };
  const retrogradesMock = { detect: vi.fn<RetrogradesService["detect"]>() };
  const ingressesMock = { detect: vi.fn<IngressesService["detect"]>() };
  const dailyCyclesMock = { detect: vi.fn<DailyCyclesService["detect"]>() };
  const monthlyLunarCycleMock = {
    detect: vi.fn<MonthlyLunarCycleService["detect"]>(),
    detectApsides: vi.fn<MonthlyLunarCycleService["detectApsides"]>(() => []),
  };
  const annualSolarCycleMock = {
    detect: vi.fn<AnnualSolarCycleService["detect"]>(),
  };
  const twilightsMock = { detect: vi.fn<TwilightsService["detect"]>() };
  const phasesMock = {
    getMartianPhaseEvents: vi.fn<
      (args: MartianPhaseEventArguments) => DetectedCalendarEvent[]
    >(() => []),
    getMercurianPhaseEvents: vi.fn<
      (args: MercurianPhaseEventArguments) => DetectedCalendarEvent[]
    >(() => []),
    getVenusianPhaseEvents: vi.fn<
      (args: VenusianPhaseEventArguments) => DetectedCalendarEvent[]
    >(() => []),
  };

  const testingModuleOptions = {
    providers: [
      OrbitalEventsService,
      { provide: DatetimeService, useValue: datetimeMock },
      { provide: EphemerisService, useValue: ephemerisAggMock },
      { provide: AspectsService, useValue: aspectsMock },
      { provide: DeclinationAspectsService, useValue: declinationAspectsMock },
      { provide: EclipsesService, useValue: eclipsesMock },
      { provide: RetrogradesService, useValue: retrogradesMock },
      { provide: IngressesService, useValue: ingressesMock },
      { provide: DailyCyclesService, useValue: dailyCyclesMock },
      { provide: MonthlyLunarCycleService, useValue: monthlyLunarCycleMock },
      { provide: AnnualSolarCycleService, useValue: annualSolarCycleMock },
      { provide: TwilightsService, useValue: twilightsMock },
      { provide: PhasesService, useValue: phasesMock },
    ],
  };

  beforeAll(async () => {
    const { instance, logger } = await buildTestingModule(
      PerfectiveService,
      testingModuleOptions,
    );

    service = instance;
    mockLoggerService = logger;
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PerfectiveService,
      testingModuleOptions,
    );

    expect(instance).toBeInstanceOf(PerfectiveService);
  });

  describe("detectByDay", () => {
    it("yields one array of events for each day", () => {
      datetimeMock.generateDates.mockReturnValue([
        moment.tz("2025-06-15", "America/New_York"),
        moment.tz("2025-06-16", "America/New_York"),
      ]);
      ephemerisAggMock.getEphemerides.mockReturnValue(emptyEphemerides);
      datetimeMock.generateMinutes.mockReturnValue([]);

      expect([...service.detectByDay(baseInput)]).toStrictEqual([[], []]);
    });
  });

  describe("detect", () => {
    it("returns an empty array when no dates are generated", () => {
      datetimeMock.generateDates.mockReturnValue([]);

      const result = service.detect(baseInput);

      expect(result).toStrictEqual([]);
    });

    it("returns an empty array when no minutes are generated within a day", () => {
      const date = moment.tz("2025-06-15", "America/New_York");
      datetimeMock.generateDates.mockReturnValue([date]);
      ephemerisAggMock.getEphemerides.mockReturnValue(emptyEphemerides);
      datetimeMock.generateMinutes.mockReturnValue([]);

      const result = service.detect(baseInput);

      expect(result).toStrictEqual([]);
    });

    it("requests ephemerides with MARGIN_MINUTES padding around the day", () => {
      const date = moment.tz("2025-06-15", "America/New_York");
      datetimeMock.generateDates.mockReturnValue([date]);
      ephemerisAggMock.getEphemerides.mockReturnValue(emptyEphemerides);
      datetimeMock.generateMinutes.mockReturnValue([]);

      service.detect(baseInput);

      expect(ephemerisAggMock.getEphemerides).toHaveBeenCalledWith(
        expect.objectContaining({
          coordinates: [-75.1652, 39.9526],
          end: moment
            .tz("2025-06-15", "America/New_York")
            .endOf("day")
            .clone()
            .add(30, "minutes"),
          start: moment
            .tz("2025-06-15", "America/New_York")
            .startOf("day")
            .clone()
            .subtract(30, "minutes"),
          timezone: "America/New_York",
        }),
      );

      const firstCallArgument =
        ephemerisAggMock.getEphemerides.mock.calls[0]?.[0];

      expect(firstCallArgument?.end.isAfter(firstCallArgument.start)).toBe(
        true,
      );
    });

    it("accumulates events returned by sub-services across all minutes", () => {
      const date = moment.tz("2025-06-15", "America/New_York");
      const minute1 = date.clone().startOf("day");
      const minute2 = date.clone().startOf("day").add(1, "minute");
      const fakeEvent1 = { summary: "event-1" } as never;
      const fakeEvent2 = { summary: "event-2" } as never;

      datetimeMock.generateDates.mockReturnValue([date]);
      ephemerisAggMock.getEphemerides.mockReturnValue(emptyEphemerides);
      datetimeMock.generateMinutes.mockReturnValue([minute1, minute2]);

      aspectsMock.detect
        .mockReturnValueOnce({ aspectBodies: [], events: [fakeEvent1] })
        .mockReturnValueOnce({ aspectBodies: [], events: [fakeEvent2] });

      for (const subMock of [
        eclipsesMock,
        retrogradesMock,
        ingressesMock,
        dailyCyclesMock,
        monthlyLunarCycleMock,
        annualSolarCycleMock,
        twilightsMock,
      ]) {
        subMock.detect.mockReturnValue([]);
      }

      phasesMock.getMartianPhaseEvents.mockReturnValue([]);
      phasesMock.getMercurianPhaseEvents.mockReturnValue([]);
      phasesMock.getVenusianPhaseEvents.mockReturnValue([]);

      const result = service.detect(baseInput);

      expect(result).toContain(fakeEvent1);
      expect(result).toContain(fakeEvent2);
    });

    it("passes the Moon distance ephemeris to lunar apsis detection", () => {
      const date = moment.tz("2025-06-15", "America/New_York");
      const minute = date.clone().startOf("day");
      const moonDistanceEphemeris = {
        [minute.toISOString()]: { distance: 0.0025, distanceSpeed: 0 },
      };
      datetimeMock.generateDates.mockReturnValue([date]);
      datetimeMock.generateMinutes.mockReturnValue([minute]);
      ephemerisAggMock.getEphemerides.mockReturnValue({
        ...emptyEphemerides,
        distanceEphemerisByBody: { moon: moonDistanceEphemeris, sun: {} },
      });
      aspectsMock.detect.mockReturnValue({ aspectBodies: [], events: [] });
      aspectsMock.seed.mockReturnValue([]);
      for (const subMock of [
        eclipsesMock,
        retrogradesMock,
        ingressesMock,
        dailyCyclesMock,
        monthlyLunarCycleMock,
        annualSolarCycleMock,
        twilightsMock,
      ]) {
        subMock.detect.mockReturnValue([]);
      }

      service.detect(baseInput);

      expect(monthlyLunarCycleMock.detectApsides).toHaveBeenCalledWith({
        minute,
        moonDistanceEphemeris,
      });
    });

    it("seeds the aspect registry from the window's first minute, once", () => {
      const firstDate = moment.tz("2025-06-15", "America/New_York");
      const secondDate = moment.tz("2025-06-16", "America/New_York");
      const firstMinute = firstDate.clone().startOf("day");
      const secondDayMinute = secondDate.clone().startOf("day");
      const seededAspectBodies: AspectBodies[] = [
        { aspect: "square", bodies: ["mars", "pluto"] },
      ];

      datetimeMock.generateDates.mockReturnValue([firstDate, secondDate]);
      ephemerisAggMock.getEphemerides.mockReturnValue(emptyEphemerides);
      datetimeMock.generateMinutes
        .mockReturnValueOnce([firstMinute])
        .mockReturnValueOnce([secondDayMinute]);
      aspectsMock.seed.mockReturnValueOnce(seededAspectBodies);
      aspectsMock.detect.mockReturnValue({ aspectBodies: [], events: [] });
      for (const subMock of [
        eclipsesMock,
        retrogradesMock,
        ingressesMock,
        dailyCyclesMock,
        monthlyLunarCycleMock,
        annualSolarCycleMock,
        twilightsMock,
      ]) {
        subMock.detect.mockReturnValue([]);
      }

      const result = service.detect(baseInput);

      expect(aspectsMock.seed).toHaveBeenCalledExactlyOnceWith({
        coordinateEphemerisByBody: emptyEphemerides.coordinateEphemerisByBody,
        minute: firstMinute,
      });
      expect(aspectsMock.detect).toHaveBeenNthCalledWith(
        1,
        expect.objectContaining({
          minute: firstMinute,
          previousAspectBodies: seededAspectBodies,
        }),
      );
      expect(result).toStrictEqual([]);
    });

    it("runs only the detector families the caller names", () => {
      const date = moment.tz("2025-06-15", "America/New_York");
      const minute = date.clone().startOf("day");
      const ingressEvent = {
        description: "Sun enters Gemini",
        end: minute,
        start: minute,
        summary: "ingress",
        tags: ["Astronomy", "Astrology", "Ingress"],
      } satisfies DetectedCalendarEvent;

      datetimeMock.generateDates.mockReturnValue([date]);
      datetimeMock.generateMinutes.mockReturnValue([minute]);
      ephemerisAggMock.getEphemerides.mockReturnValue(emptyEphemerides);
      ingressesMock.detect.mockReturnValue([ingressEvent]);

      const result = service.detect(baseInput, {
        families: new Set(["ingresses"]),
      });

      expect(result).toStrictEqual([ingressEvent]);
      expect(aspectsMock.seed).not.toHaveBeenCalled();
      expect(aspectsMock.detect).not.toHaveBeenCalled();

      for (const skipped of [
        eclipsesMock,
        retrogradesMock,
        dailyCyclesMock,
        monthlyLunarCycleMock,
        annualSolarCycleMock,
        twilightsMock,
      ]) {
        expect(skipped.detect).not.toHaveBeenCalled();
      }

      expect(monthlyLunarCycleMock.detectApsides).not.toHaveBeenCalled();
      expect(phasesMock.getMartianPhaseEvents).not.toHaveBeenCalled();
    });

    it("runs the Venusian, Mercurian and Martian phase detectors when no families are named", () => {
      const date = moment.tz("2025-06-15", "America/New_York");
      const minute = date.clone().startOf("day");
      const phaseEvent = (marker: string): DetectedCalendarEvent => ({
        description: `${marker} phase`,
        end: minute,
        start: minute,
        summary: `${marker} phase`,
        tags: ["Astronomy", "Astrology", "Planetary Phase", marker],
      });

      datetimeMock.generateDates.mockReturnValue([date]);
      datetimeMock.generateMinutes.mockReturnValue([minute]);
      ephemerisAggMock.getEphemerides.mockReturnValue(emptyEphemerides);
      phasesMock.getVenusianPhaseEvents.mockReturnValueOnce([
        phaseEvent("Venusian"),
      ]);
      phasesMock.getMercurianPhaseEvents.mockReturnValueOnce([
        phaseEvent("Mercurian"),
      ]);
      phasesMock.getMartianPhaseEvents.mockReturnValueOnce([
        phaseEvent("Martian"),
      ]);

      const markers = service
        .detect(baseInput)
        .flatMap(({ tags }) =>
          tags.filter((tag) =>
            ["Martian", "Mercurian", "Venusian"].includes(tag),
          ),
        );

      expect(markers.toSorted()).toStrictEqual([
        "Martian",
        "Mercurian",
        "Venusian",
      ]);
    });

    it("logs a completion summary with the total event count", () => {
      const date = moment.tz("2025-06-15", "America/New_York");
      datetimeMock.generateDates.mockReturnValue([date]);
      ephemerisAggMock.getEphemerides.mockReturnValue(emptyEphemerides);
      datetimeMock.generateMinutes.mockReturnValue([]);

      const result = service.detect(baseInput);

      expect(mockLoggerService.info).toHaveBeenCalledWith(
        "🔭 Finished a perfective sweep",
        undefined,
        { events: result.length },
      );
    });
  });

  describe("ephemerisNeedsFor", () => {
    const only = (...families: DetectorFamily[]): EphemerisNeeds =>
      service.ephemerisNeedsFor(new Set(families));

    it("needs every body and each feature's bodies for every family", () => {
      const needs = service.ephemerisNeedsFor(new Set(detectorFamilies));

      expect(needs.coordinateBodies).toStrictEqual(bodies);
      expect(needs.azimuthElevationBodies).toStrictEqual(
        azimuthElevationBodies,
      );
      expect(needs.distanceBodies).toStrictEqual(["sun", "moon"]);
      expect(needs.illuminationBodies).toStrictEqual([
        "mercury",
        "venus",
        "mars",
      ]);
    });

    it.each(["aspects", "ingresses", "retrogrades"] as const)(
      "needs every body's coordinates and no other feature for %s alone",
      (family) => {
        expect(only(family)).toStrictEqual({
          azimuthElevationBodies: [],
          coordinateBodies: bodies,
          distanceBodies: [],
          illuminationBodies: [],
        });
      },
    );

    it("needs the Sun and Moon, horizon and distance, for eclipses alone", () => {
      expect(only("eclipses")).toStrictEqual({
        azimuthElevationBodies: ["sun", "moon"],
        coordinateBodies: ["moon", "sun"],
        distanceBodies: ["sun", "moon"],
        illuminationBodies: [],
      });
    });

    it("needs only the Sun's horizon for twilights alone", () => {
      expect(only("twilights")).toStrictEqual({
        azimuthElevationBodies: ["sun"],
        coordinateBodies: ["sun"],
        distanceBodies: [],
        illuminationBodies: [],
      });
    });

    it("needs the inner planets' illumination and coordinates for phases alone", () => {
      expect(only("phases")).toStrictEqual({
        azimuthElevationBodies: [],
        coordinateBodies: ["mars", "mercury", "sun", "venus"],
        distanceBodies: [],
        illuminationBodies: ["mercury", "venus", "mars"],
      });
    });

    it("joins what several families need, in the order the full lists keep", () => {
      expect(only("solarCycle", "lunarCycle")).toStrictEqual({
        azimuthElevationBodies: [],
        coordinateBodies: ["moon", "sun"],
        distanceBodies: ["sun", "moon"],
        illuminationBodies: [],
      });
    });

    it("needs nothing when no family runs", () => {
      expect(only()).toStrictEqual({
        azimuthElevationBodies: [],
        coordinateBodies: [],
        distanceBodies: [],
        illuminationBodies: [],
      });
    });
  });
});
