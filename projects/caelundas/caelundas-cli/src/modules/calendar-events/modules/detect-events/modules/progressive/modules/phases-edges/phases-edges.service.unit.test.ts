import { createMock } from "@golevelup/ts-vitest";
import moment from "moment-timezone";
import { describe, expect, it } from "vitest";

import { buildTestingModule } from "@codebase/testing/nestjs";

import { BoundarySearchService } from "../../../../../../../boundary-search/boundary-search.service";
import { EphemerisService } from "../../../../../../../ephemeris/ephemeris.service";
import { MathService } from "../../../../../../../ephemeris/modules/math/math.service";
import { PhasesService } from "../../../../../../../perfective/modules/orbital-events/modules/phases/phases.service";

import { PhasesEdgesService } from "./phases-edges.service";

import type { SweepWindow } from "../../../../../../../boundary-search/boundary-search.types";
import type { Input } from "../../../../../../../input/input.types";

const WINDOW: SweepWindow = {
  end: moment.utc("2026-04-11T00:00:00Z"),
  start: moment.utc("2026-04-10T00:00:00Z"),
};

/** A service whose planets all stand 30° east of the Sun, at any minute. */
async function buildVisiblePlanets(
  findBeyondLimit: BoundarySearchService["findBeyondLimit"],
): Promise<{ phasesService: PhasesService; service: PhasesEdgesService }> {
  const phasesService = createMock<PhasesService>({
    getInnerPlanetPhaseEvents: () => [],
  });
  const ephemeris = { mars: {}, mercury: {}, sun: {}, venus: {} };
  const { instance } = await buildTestingModule(PhasesEdgesService, {
    providers: [
      {
        provide: BoundarySearchService,
        useValue: createMock<BoundarySearchService>({
          findBeyondLimit,
          findEdgeEvents: () => [],
        }),
      },
      {
        provide: EphemerisService,
        useValue: createMock<EphemerisService>({
          getCoordinateEphemerisByBody: () => ephemeris,
          getCoordinateFromEphemeris: () => 0,
          getIlluminationEphemerisByBody: () => ephemeris,
        }),
      },
      {
        provide: MathService,
        useValue: createMock<MathService>({
          getAngularSeparation: () => 30,
          normalizeDegrees: () => 210,
        }),
      },
      { provide: PhasesService, useValue: phasesService },
    ],
  });

  return { phasesService, service: instance };
}

describe(PhasesEdgesService, () => {
  it("resolves with its dependencies", async () => {
    expect.hasAssertions();

    const { instance } = await buildTestingModule(PhasesEdgesService, {
      mocks: [
        BoundarySearchService,
        EphemerisService,
        MathService,
        PhasesService,
      ],
    });

    expect(instance).toBeInstanceOf(PhasesEdgesService);
  });

  it("leaves out the greatest elongation of an apparition with no known rise or set", async () => {
    const { phasesService, service } = await buildVisiblePlanets(
      () => undefined,
    );

    expect(service.findEdgeEvents(WINDOW, createMock<Input>())).toStrictEqual(
      [],
    );
    expect(phasesService.getInnerPlanetPhaseEvents).not.toHaveBeenCalled();
  });

  it("leaves out the greatest elongation when no minute around the peak has one", async () => {
    const { phasesService, service } = await buildVisiblePlanets(
      ({ from }) => ({ inside: from, outside: from }),
    );

    expect(service.findEdgeEvents(WINDOW, createMock<Input>())).toStrictEqual(
      [],
    );
    // Seven minutes around the peak, for two planets at two window edges.
    expect(phasesService.getInnerPlanetPhaseEvents).toHaveBeenCalledTimes(28);
  });
});
