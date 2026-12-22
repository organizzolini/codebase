import { Injectable } from "@nestjs/common";

import { EphemerisService } from "../../../ephemeris/ephemeris.service";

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

  /** Lunar phases and apsides at one minute. */
  private detectLunarCycle(
    minute: Moment,
    ephemerides: Ephemerides,
  ): DetectedCalendarEvent[] {
    const { coordinateEphemerisByBody, distanceEphemerisByBody } = ephemerides;
    return [
      ...this.monthlyLunarCycleService.detect({
        minute,
        moonCoordinateEphemeris: EphemerisService.getBodyEphemeris(
          coordinateEphemerisByBody,
          "moon",
        ),
        sunCoordinateEphemeris: EphemerisService.getBodyEphemeris(
          coordinateEphemerisByBody,
          "sun",
        ),
      }),
      ...this.monthlyLunarCycleService.detectApsides({
        minute,
        moonDistanceEphemeris: EphemerisService.getBodyEphemeris(
          distanceEphemerisByBody,
          "moon",
        ),
      }),
    ];
  }

  /** Martian, Mercurian and Venusian phases at one minute. */
  private detectPlanetaryPhases(
    minute: Moment,
    ephemerides: Ephemerides,
  ): DetectedCalendarEvent[] {
    const { coordinateEphemerisByBody, illuminationEphemerisByBody } =
      ephemerides;
    return [
      ...this.phasesService.getMartianPhaseEvents({
        marsCoordinateEphemeris: EphemerisService.getBodyEphemeris(
          coordinateEphemerisByBody,
          "mars",
        ),
        marsIlluminationEphemeris: EphemerisService.getBodyEphemeris(
          illuminationEphemerisByBody,
          "mars",
        ),
        minute,
        sunCoordinateEphemeris: EphemerisService.getBodyEphemeris(
          coordinateEphemerisByBody,
          "sun",
        ),
      }),
      ...this.phasesService.getMercurianPhaseEvents({
        mercuryCoordinateEphemeris: EphemerisService.getBodyEphemeris(
          coordinateEphemerisByBody,
          "mercury",
        ),
        mercuryIlluminationEphemeris: EphemerisService.getBodyEphemeris(
          illuminationEphemerisByBody,
          "mercury",
        ),
        minute,
        sunCoordinateEphemeris: EphemerisService.getBodyEphemeris(
          coordinateEphemerisByBody,
          "sun",
        ),
      }),
      ...this.phasesService.getVenusianPhaseEvents({
        minute,
        sunCoordinateEphemeris: EphemerisService.getBodyEphemeris(
          coordinateEphemerisByBody,
          "sun",
        ),
        venusCoordinateEphemeris: EphemerisService.getBodyEphemeris(
          coordinateEphemerisByBody,
          "venus",
        ),
        venusIlluminationEphemeris: EphemerisService.getBodyEphemeris(
          illuminationEphemerisByBody,
          "venus",
        ),
      }),
    ];
  }

  // 🌎 Public Methods

  /** Detects orbital-state events for the requested detector families at one minute. */
  detect(
    minute: Moment,
    ephemerides: Ephemerides,
    families: ReadonlySet<DetectorFamily>,
  ): DetectedCalendarEvent[] {
    const { coordinateEphemerisByBody, distanceEphemerisByBody } = ephemerides;
    return [
      ...(families.has("retrogrades")
        ? this.retrogradesService.detect({ coordinateEphemerisByBody, minute })
        : []),
      ...(families.has("ingresses")
        ? this.ingressesService.detect({ coordinateEphemerisByBody, minute })
        : []),
      ...(families.has("lunarCycle")
        ? this.detectLunarCycle(minute, ephemerides)
        : []),
      ...(families.has("solarCycle")
        ? this.annualSolarCycleService.detect({
            minute,
            sunCoordinateEphemeris: EphemerisService.getBodyEphemeris(
              coordinateEphemerisByBody,
              "sun",
            ),
            sunDistanceEphemeris: EphemerisService.getBodyEphemeris(
              distanceEphemerisByBody,
              "sun",
            ),
          })
        : []),
      ...(families.has("phases")
        ? this.detectPlanetaryPhases(minute, ephemerides)
        : []),
    ];
  }
}
