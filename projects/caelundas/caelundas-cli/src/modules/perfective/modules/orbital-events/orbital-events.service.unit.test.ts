import moment from "moment-timezone";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { detectorFamilies } from "../../perfective.constants";

import { AnnualSolarCycleService } from "./modules/annual-solar-cycle/annual-solar-cycle.service";
import { IngressesService } from "./modules/ingresses/ingresses.service";
import { MonthlyLunarCycleService } from "./modules/monthly-lunar-cycle/monthly-lunar-cycle.service";
import { PhasesService } from "./modules/phases/phases.service";
import { RetrogradesService } from "./modules/retrogrades/retrogrades.service";
import { OrbitalEventsService } from "./orbital-events.service";

import type { DetectedCalendarEvent } from "../../../calendar-events/calendar-events.types";
import type { Ephemerides } from "../../../ephemeris/ephemeris.types";

const emptyEphemerides: Ephemerides = {
  azimuthElevationEphemerisByBody: {},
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

describe(OrbitalEventsService, () => {
  let service: OrbitalEventsService;

  const retrogradesMock = {
    detect: vi.fn<RetrogradesService["detect"]>(() => []),
  };
  const ingressesMock = { detect: vi.fn<IngressesService["detect"]>(() => []) };
  const monthlyLunarCycleMock = {
    detect: vi.fn<MonthlyLunarCycleService["detect"]>(() => []),
    detectApsides: vi.fn<MonthlyLunarCycleService["detectApsides"]>(() => []),
  };
  const annualSolarCycleMock = {
    detect: vi.fn<AnnualSolarCycleService["detect"]>(() => []),
  };
  const phasesMock = {
    getInnerPlanetPhaseEvents: vi.fn<
      PhasesService["getInnerPlanetPhaseEvents"]
    >(() => []),
    getMartianPhaseEvents: vi.fn<PhasesService["getMartianPhaseEvents"]>(
      () => [],
    ),
  };

  const testingModuleOptions = {
    providers: [
      { provide: RetrogradesService, useValue: retrogradesMock },
      { provide: IngressesService, useValue: ingressesMock },
      { provide: MonthlyLunarCycleService, useValue: monthlyLunarCycleMock },
      { provide: AnnualSolarCycleService, useValue: annualSolarCycleMock },
      { provide: PhasesService, useValue: phasesMock },
    ],
  };

  beforeAll(async () => {
    const { instance } = await buildTestingModule(
      OrbitalEventsService,
      testingModuleOptions,
    );

    service = instance;
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      OrbitalEventsService,
      testingModuleOptions,
    );

    expect(instance).toBeInstanceOf(OrbitalEventsService);
  });

  it("aggregates events across all enabled orbital families", () => {
    const minute = moment.utc("2025-06-15T12:00:00Z");
    const makeEvent = (summary: string): DetectedCalendarEvent => ({
      description: summary,
      end: minute,
      start: minute,
      summary,
      tags: ["Astronomy"],
    });
    retrogradesMock.detect.mockReturnValueOnce([makeEvent("retrograde")]);
    ingressesMock.detect.mockReturnValueOnce([makeEvent("ingress")]);
    monthlyLunarCycleMock.detect.mockReturnValueOnce([makeEvent("lunar")]);
    monthlyLunarCycleMock.detectApsides.mockReturnValueOnce([
      makeEvent("apsis"),
    ]);
    annualSolarCycleMock.detect.mockReturnValueOnce([makeEvent("solar")]);
    phasesMock.getMartianPhaseEvents.mockReturnValueOnce([makeEvent("mars")]);
    phasesMock.getInnerPlanetPhaseEvents
      .mockReturnValueOnce([makeEvent("venus")])
      .mockReturnValueOnce([makeEvent("mercury")]);

    const events = service.detect(
      minute,
      emptyEphemerides,
      new Set(detectorFamilies),
    );

    expect(events.map((event) => event.summary)).toStrictEqual([
      "retrograde",
      "ingress",
      "lunar",
      "apsis",
      "solar",
      "mars",
      "venus",
      "mercury",
    ]);
    expect(
      phasesMock.getInnerPlanetPhaseEvents.mock.calls.map(
        ([{ planet }]) => planet.body,
      ),
    ).toStrictEqual(["venus", "mercury"]);
  });

  it("skips orbital detectors not present in families", () => {
    const minute = moment.utc("2025-06-15T12:00:00Z");

    const events = service.detect(
      minute,
      emptyEphemerides,
      new Set(["eclipses"]),
    );

    expect(events).toStrictEqual([]);
    expect(retrogradesMock.detect).not.toHaveBeenCalled();
    expect(ingressesMock.detect).not.toHaveBeenCalled();
    expect(monthlyLunarCycleMock.detect).not.toHaveBeenCalled();
    expect(annualSolarCycleMock.detect).not.toHaveBeenCalled();
    expect(phasesMock.getMartianPhaseEvents).not.toHaveBeenCalled();
  });
});
