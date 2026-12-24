import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";

import { BoundarySearchService } from "../../../../../../../boundary-search/boundary-search.service";
import { EphemerisService } from "../../../../../../../ephemeris/ephemeris.service";
import {
  DEGREES_PER_HALF_YEAR,
  DEGREES_PER_SEASON,
  DEGREES_PER_SOLAR_YEAR_POINT,
  DEGREES_PER_WHEEL_SPAN,
  SOLAR_SEARCH_STEP_MINUTES,
} from "../../../../../../../perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle.constants";
import { AnnualSolarCycleService } from "../../../../../../../perfective/modules/orbital-events/modules/annual-solar-cycle/annual-solar-cycle.service";

import type {
  EdgeEventsFinder,
  SweepWindow,
} from "../../../../../../../boundary-search/boundary-search.types";
import type { DistanceEphemeris } from "../../../../../../../ephemeris/ephemeris.types";
import type { DetectedCalendarEvent } from "../../../../../../calendar-events.types";
import type { Moment } from "moment-timezone";

/**
 * Finds the points of the Sun's year and the apsis a sweep window cut off, so
 * every span of the year and the advancing or retreating
 * underway at its start or end are whole spans.
 */
@Injectable()
export class AnnualSolarCycleEdgesService implements EdgeEventsFinder {
  // 🏗 Dependency Injection

  constructor(
    private readonly annualSolarCycleService: AnnualSolarCycleService,
    private readonly boundarySearchService: BoundarySearchService,
    private readonly ephemerisService: EphemerisService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(AnnualSolarCycleEdgesService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  readonly family = "solarCycle" as const;

  // 🔏 Private Methods

  /** Detects the apsis at a minute, from the Sun's radial speed around it. */
  private detectApsisAt(minute: Moment): DetectedCalendarEvent[] {
    return this.annualSolarCycleService.getSolarApsisEvents({
      minute,
      sunDistanceEphemeris: this.getSunDistance(minute, 1),
    });
  }

  /** Detects the point of the year reached at a minute. */
  private detectPointAt(minute: Moment): DetectedCalendarEvent[] {
    return this.annualSolarCycleService.getAnnualSolarCycleEvents({
      minute,
      sunCoordinateEphemeris: EphemerisService.getBodyEphemeris(
        this.ephemerisService.getCoordinateEphemerisByBody({
          bodies: ["sun"],
          end: minute,
          start: minute.clone().subtract(1, "minute"),
          timezone: "UTC",
        }),
        "sun",
      ),
    });
  }

  /** The Sun's distance and radial speed at a minute and as many either side. */
  private getSunDistance(minute: Moment, margin: number): DistanceEphemeris {
    return EphemerisService.getBodyEphemeris(
      this.ephemerisService.getDistanceEphemerisByBody({
        bodies: ["sun"],
        end: minute.clone().add(margin, "minutes"),
        start: minute.clone().subtract(margin, "minutes"),
        timezone: "UTC",
      }),
      "sun",
    );
  }

  /** The Sun's ecliptic longitude at a minute. */
  private getSunLongitude(minute: Moment): number {
    return this.ephemerisService.getCoordinateFromEphemeris(
      EphemerisService.getBodyEphemeris(
        this.ephemerisService.getCoordinateEphemerisByBody({
          bodies: ["sun"],
          end: minute,
          start: minute,
          timezone: "UTC",
        }),
        "sun",
      ),
      minute.toISOString(),
      "longitude",
    );
  }

  // 🌎 Public Methods

  /**
   * The points bounding each span of the year underway just outside the
   * window, by the Sun's longitude, and the apsis by its radial speed.
   */
  findEdgeEvents(window: SweepWindow): DetectedCalendarEvent[] {
    // Half years start at the equinoxes and, 90° on, at the solstices, so
    // the two bound every season too.
    const slices = [
      [DEGREES_PER_SOLAR_YEAR_POINT, 0],
      [DEGREES_PER_WHEEL_SPAN, 0],
      [DEGREES_PER_HALF_YEAR, 0],
      [DEGREES_PER_HALF_YEAR, DEGREES_PER_SEASON],
    ] as const;

    return [
      ...slices.flatMap(([degrees, offset]) =>
        this.boundarySearchService.findEdgeEvents({
          detectAt: (minute) => this.detectPointAt(minute),
          stateAt: (minute) =>
            Math.floor(
              ((this.getSunLongitude(minute) - offset + 360) % 360) / degrees,
            ),
          stepMinutes: SOLAR_SEARCH_STEP_MINUTES,
          window,
        }),
      ),
      ...this.boundarySearchService.findEdgeEvents({
        detectAt: (minute) => this.detectApsisAt(minute),
        stateAt: (minute) =>
          this.ephemerisService.getDistanceSpeedFromEphemeris(
            this.getSunDistance(minute, 0),
            minute.toISOString(),
          ) > 0,
        stepMinutes: SOLAR_SEARCH_STEP_MINUTES,
        window,
      }),
    ];
  }
}
