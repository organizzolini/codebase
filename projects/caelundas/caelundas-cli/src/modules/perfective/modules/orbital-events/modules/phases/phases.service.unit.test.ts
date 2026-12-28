import moment from "moment-timezone";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { ElongationSpansService } from "./modules/elongation-spans/elongation-spans.service";
import { InnerPlanetPhaseService } from "./modules/inner-planet-phase/inner-planet-phase.service";
import { MartianPhaseService } from "./modules/martian-phase/martian-phase.service";
import { ELONGATION_PLANETS } from "./phases.constants";
import { PhasesService } from "./phases.service";

import type { DetectedCalendarEvent } from "../../../../../calendar-events/calendar-events.types";

const minute = moment.utc("2024-01-01T00:00:00.000Z");

const createEvent = (
  description: string,
  tags: string[],
): DetectedCalendarEvent => ({
  description,
  end: minute,
  start: minute,
  summary: description,
  tags,
});

describe(PhasesService, () => {
  let service: PhasesService;

  const innerPlanetPhaseService = {
    detectProgressive: vi.fn<InnerPlanetPhaseService["detectProgressive"]>(),
    getInnerPlanetPhaseEvents:
      vi.fn<InnerPlanetPhaseService["getInnerPlanetPhaseEvents"]>(),
  };
  const martianPhaseService = {
    getMartianPhaseEvents:
      vi.fn<MartianPhaseService["getMartianPhaseEvents"]>(),
  };
  const elongationSpansService = {
    detectProgressive: vi.fn<ElongationSpansService["detectProgressive"]>(),
  };

  const testingModuleOptions = {
    providers: [
      { provide: InnerPlanetPhaseService, useValue: innerPlanetPhaseService },
      { provide: MartianPhaseService, useValue: martianPhaseService },
      { provide: ElongationSpansService, useValue: elongationSpansService },
    ],
  };

  beforeAll(async () => {
    const { instance } = await buildTestingModule(
      PhasesService,
      testingModuleOptions,
    );

    service = instance;
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("resolves with its dependencies", async () => {
    const { instance } = await buildTestingModule(
      PhasesService,
      testingModuleOptions,
    );

    expect(instance).toBeInstanceOf(PhasesService);
  });

  it("delegates an inner planet's phases", () => {
    const event = createEvent("Venus Morning Rise", ["Planetary Phase"]);
    const args = {
      illuminationEphemeris: {},
      minute,
      planet: ELONGATION_PLANETS[0],
      planetCoordinateEphemeris: {},
      sunCoordinateEphemeris: {},
    };
    innerPlanetPhaseService.getInnerPlanetPhaseEvents.mockReturnValue([event]);

    expect(service.getInnerPlanetPhaseEvents(args)).toStrictEqual([event]);
    expect(
      innerPlanetPhaseService.getInnerPlanetPhaseEvents,
    ).toHaveBeenCalledExactlyOnceWith(args);
  });

  it("delegates Mars's phases", () => {
    const event = createEvent("Mars Morning Rise", ["Planetary Phase"]);
    const args = {
      marsCoordinateEphemeris: {},
      marsIlluminationEphemeris: {},
      minute,
      sunCoordinateEphemeris: {},
    };
    martianPhaseService.getMartianPhaseEvents.mockReturnValue([event]);

    expect(service.getMartianPhaseEvents(args)).toStrictEqual([event]);
    expect(
      martianPhaseService.getMartianPhaseEvents,
    ).toHaveBeenCalledExactlyOnceWith(args);
  });

  it("builds spans from the planetary phase events alone", () => {
    const phase = createEvent("Venus Morning Rise", [
      "Planetary Phase",
      "Venusian",
    ]);
    const visibility = createEvent("Venus Morning Star", ["Venusian"]);
    const widening = createEvent("Venus Morning Star Widening", ["Venusian"]);
    innerPlanetPhaseService.detectProgressive.mockReturnValue([visibility]);
    elongationSpansService.detectProgressive.mockReturnValue([widening]);

    expect(
      service.detectProgressive([phase, createEvent("Other", ["Astronomy"])]),
    ).toStrictEqual([visibility, widening]);
    expect(
      innerPlanetPhaseService.detectProgressive,
    ).toHaveBeenCalledExactlyOnceWith([phase]);
    expect(
      elongationSpansService.detectProgressive,
    ).toHaveBeenCalledExactlyOnceWith([phase]);
  });
});
