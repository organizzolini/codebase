import { Injectable } from "@nestjs/common";

import { AnnualSolarCycleService } from "./modules/annual-solar-cycle/annual-solar-cycle.service";
import { IngressesService } from "./modules/ingresses/ingresses.service";
import { MonthlyLunarCycleService } from "./modules/monthly-lunar-cycle/monthly-lunar-cycle.service";
import { PhasesService } from "./modules/phases/phases.service";
import { RetrogradesService } from "./modules/retrogrades/retrogrades.service";

import type { DetectedCalendarEvent } from "../../../calendar-events/calendar-events.types";
import type { Ephemerides } from "../../../ephemeris/ephemeris.types";
import type { DetectorFamily } from "../../perfective.types";
import type { Moment } from "moment-timezone";

/**
 * Detects minute-level orbital events across retrogrades, ingresses, lunar
 * phases and apsides, annual solar cycle, and planetary phases.
 */
@Injectable()
export class OrbitalEventsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly retrogradesService: RetrogradesService,
    private readonly ingressesService: IngressesService,
    private readonly monthlyLunarCycleService: MonthlyLunarCycleService,
    private readonly annualSolarCycleService: AnnualSolarCycleService,
    private readonly phasesService: PhasesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Detects orbital-state events for the requested detector families at one minute. */
  detect(
    minute: Moment,
    ephemerides: Ephemerides,
    families: ReadonlySet<DetectorFamily>,
  ): DetectedCalendarEvent[] {
    const {
      coordinateEphemerisByBody,
      distanceEphemerisByBody,
      illuminationEphemerisByBody,
    } = ephemerides;
    return [
      ...(families.has("retrogrades")
        ? this.retrogradesService.detect({ coordinateEphemerisByBody, minute })
        : []),
      ...(families.has("ingresses")
        ? this.ingressesService.detect({ coordinateEphemerisByBody, minute })
        : []),
      ...(families.has("lunarCycle")
        ? [
            ...this.monthlyLunarCycleService.detect({
              minute,
              moonCoordinateEphemeris: coordinateEphemerisByBody.moon,
              sunCoordinateEphemeris: coordinateEphemerisByBody.sun,
            }),
            ...this.monthlyLunarCycleService.detectApsides({
              minute,
              moonDistanceEphemeris: distanceEphemerisByBody.moon,
            }),
          ]
        : []),
      ...(families.has("solarCycle")
        ? this.annualSolarCycleService.detect({
            minute,
            sunCoordinateEphemeris: coordinateEphemerisByBody.sun,
            sunDistanceEphemeris: distanceEphemerisByBody.sun,
          })
        : []),
      ...(families.has("phases")
        ? [
            ...this.phasesService.getMartianPhaseEvents({
              marsCoordinateEphemeris: coordinateEphemerisByBody.mars,
              marsIlluminationEphemeris: illuminationEphemerisByBody.mars,
              minute,
              sunCoordinateEphemeris: coordinateEphemerisByBody.sun,
            }),
            ...this.phasesService.getMercurianPhaseEvents({
              mercuryCoordinateEphemeris: coordinateEphemerisByBody.mercury,
              mercuryIlluminationEphemeris: illuminationEphemerisByBody.mercury,
              minute,
              sunCoordinateEphemeris: coordinateEphemerisByBody.sun,
            }),
            ...this.phasesService.getVenusianPhaseEvents({
              minute,
              sunCoordinateEphemeris: coordinateEphemerisByBody.sun,
              venusCoordinateEphemeris: coordinateEphemerisByBody.venus,
              venusIlluminationEphemeris: illuminationEphemerisByBody.venus,
            }),
          ]
        : []),
    ];
  }
}
