import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";

import {
  azimuthElevationBodies,
  distanceBodies,
  illuminationBodies,
} from "../ephemeris/ephemeris.constants";
import { EphemerisService } from "../ephemeris/ephemeris.service";
import { bodies } from "../ephemeris/modules/ephemeris-constants/symbol-ephemeris.constants";

import { AspectsService } from "./modules/aspects/aspects.service";
import { DeclinationAspectsService } from "./modules/aspects/modules/declination-aspects/declination-aspects.service";
import { DailyCyclesService } from "./modules/daily-cycles/daily-cycles.service";
import { DatetimeService } from "./modules/datetime/datetime.service";
import { EclipsesService } from "./modules/eclipses/eclipses.service";
import { OrbitalEventsService } from "./modules/orbital-events/orbital-events.service";
import { TwilightsService } from "./modules/twilights/twilights.service";
import {
  detectorFamilies,
  familyEphemerisNeeds,
  MARGIN_MINUTES,
} from "./perfective.constants";

import type { DetectedCalendarEvent } from "../calendar-events/calendar-events.types";
import type {
  Body,
  Coordinates,
  Ephemerides,
  EphemerisNeeds,
} from "../ephemeris/ephemeris.types";
import type { Input } from "../input/input.types";
import type { AspectBodies } from "./modules/aspects/aspects.types";
import type { DetectorFamily, PerfectiveOptions } from "./perfective.types";
import type { Moment } from "moment-timezone";

/**
 * Orchestrates minute-by-minute detection of all astronomical events for a date range.
 *
 * Computes ephemerides day-by-day and delegates to specialized services to identify
 * aspects, eclipses, retrogrades, ingresses, daily cycles, lunar phases,
 * annual solar cycle events, and twilight transitions.
 */
@Injectable()
export class PerfectiveService {
  // 🏗 Dependency Injection

  constructor(
    private readonly datetimeService: DatetimeService,
    private readonly ephemerisService: EphemerisService,
    private readonly aspectsService: AspectsService,
    private readonly declinationAspectsService: DeclinationAspectsService,
    private readonly eclipsesService: EclipsesService,
    private readonly dailyCyclesService: DailyCyclesService,
    private readonly twilightsService: TwilightsService,
    private readonly orbitalEventsService: OrbitalEventsService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(PerfectiveService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Sweeps one day minute-by-minute, aggregating perfective events and rolling aspect state forward. */
  private detectDayEvents(args: {
    coordinates: Coordinates;
    date: Moment;
    families: ReadonlySet<DetectorFamily>;
    /** Undefined on the sweep's first day, which seeds the registry instead. */
    previousAspectBodies: AspectBodies[] | undefined;
    timezone: string;
  }): {
    events: DetectedCalendarEvent[];
    previousAspectBodies: AspectBodies[];
  } {
    const { coordinates, date, families, timezone } = args;
    const startOfDay = date.clone().startOf("day");
    const endOfDay = date.clone().endOf("day");
    const ephemerides = this.ephemerisService.getEphemerides({
      coordinates,
      end: endOfDay.clone().add(MARGIN_MINUTES, "minutes"),
      needs: this.ephemerisNeedsFor(families),
      start: startOfDay.clone().subtract(MARGIN_MINUTES, "minutes"),
      timezone,
    });
    const events: DetectedCalendarEvent[] = [];
    let previousAspectBodies = args.previousAspectBodies ?? [];
    if (families.has("aspects") && args.previousAspectBodies === undefined) {
      previousAspectBodies = this.aspectsService.seed({
        coordinateEphemerisByBody: ephemerides.coordinateEphemerisByBody,
        minute: startOfDay,
      });
    }
    for (const minute of this.datetimeService.generateMinutes(
      startOfDay,
      endOfDay,
    )) {
      const result = this.detectMinuteEvents({
        ephemerides,
        families,
        minute,
        previousAspectBodies,
      });
      previousAspectBodies = result.aspectBodies;
      events.push(...result.events);
    }
    return { events, previousAspectBodies };
  }

  /** Detects all minute-level event families and returns both events and updated aspect-body state. */
  private detectMinuteEvents(args: {
    ephemerides: Ephemerides;
    families: ReadonlySet<DetectorFamily>;
    minute: Moment;
    previousAspectBodies: AspectBodies[];
  }): { aspectBodies: AspectBodies[]; events: DetectedCalendarEvent[] } {
    const { ephemerides, families, minute, previousAspectBodies } = args;
    const { aspectBodies, events: aspectEvents } = families.has("aspects")
      ? this.aspectsService.detect({
          coordinateEphemerisByBody: ephemerides.coordinateEphemerisByBody,
          minute,
          previousAspectBodies,
        })
      : { aspectBodies: previousAspectBodies, events: [] };
    const events: DetectedCalendarEvent[] = [
      ...aspectEvents,
      ...(families.has("declinationAspects")
        ? this.declinationAspectsService.detect({
            coordinateEphemerisByBody: ephemerides.coordinateEphemerisByBody,
            minute,
          })
        : []),
      ...this.detectObservationalEvents(minute, ephemerides, families),
      ...this.orbitalEventsService.detect(minute, ephemerides, families),
    ];
    return { aspectBodies, events };
  }

  /** Detects local observational phenomena such as eclipses, crossings, twilights, and rises/sets. */
  private detectObservationalEvents(
    minute: Moment,
    ephemerides: Ephemerides,
    families: ReadonlySet<DetectorFamily>,
  ): DetectedCalendarEvent[] {
    const {
      azimuthElevationEphemerisByBody,
      coordinateEphemerisByBody,
      distanceEphemerisByBody,
    } = ephemerides;
    return [
      ...(families.has("eclipses")
        ? this.eclipsesService.detect({
            minute,
            moonAzimuthElevationEphemeris: EphemerisService.getBodyEphemeris(
              azimuthElevationEphemerisByBody,
              "moon",
            ),
            moonCoordinateEphemeris: EphemerisService.getBodyEphemeris(
              coordinateEphemerisByBody,
              "moon",
            ),
            moonDistanceEphemeris: EphemerisService.getBodyEphemeris(
              distanceEphemerisByBody,
              "moon",
            ),
            sunAzimuthElevationEphemeris: EphemerisService.getBodyEphemeris(
              azimuthElevationEphemerisByBody,
              "sun",
            ),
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
      ...(families.has("dailyCycles")
        ? this.dailyCyclesService.detect({
            minute,
            moonAzimuthElevationEphemeris: EphemerisService.getBodyEphemeris(
              azimuthElevationEphemerisByBody,
              "moon",
            ),
            sunAzimuthElevationEphemeris: EphemerisService.getBodyEphemeris(
              azimuthElevationEphemerisByBody,
              "sun",
            ),
          })
        : []),
      ...(families.has("twilights")
        ? this.twilightsService.detect({
            minute,
            sunAzimuthElevationEphemeris: EphemerisService.getBodyEphemeris(
              azimuthElevationEphemerisByBody,
              "sun",
            ),
          })
        : []),
    ];
  }

  // 🌎 Public Methods

  /**
   * Detects all perfective (instantaneous) astronomical events within the given date range.
   *
   * Detects all events at the input's minutes; `options.families` limits which
   * detector families run.
   */
  detect(
    input: Input,
    options: PerfectiveOptions = {},
  ): DetectedCalendarEvent[] {
    return [...this.detectByDay(input, options)].flat();
  }

  /**
   * Detects the perfective events one local day at a time, so a caller can
   * store each day's events before the next day is computed.
   */
  *detectByDay(
    input: Input,
    options: PerfectiveOptions = {},
  ): Generator<DetectedCalendarEvent[]> {
    const { families = new Set(detectorFamilies) } = options;
    const { end, latitude, longitude, start, timezone } = input;
    const coordinates: Coordinates = [longitude, latitude];
    let previousAspectBodies: AspectBodies[] | undefined;
    let events = 0;
    for (const date of this.datetimeService.generateDates(
      start,
      end,
      timezone,
    )) {
      const result = this.detectDayEvents({
        coordinates,
        date,
        families,
        previousAspectBodies,
        timezone,
      });
      previousAspectBodies = result.previousAspectBodies;
      events += result.events.length;
      yield result.events;
    }
    this.logger.info("🔭 Finished a perfective sweep", undefined, { events });
  }

  /**
   * The bodies and features a sweep of these families needs ephemerides for, in
   * the order the full lists keep. Every feature body is also a coordinate body.
   */
  public ephemerisNeedsFor(
    families: ReadonlySet<DetectorFamily>,
  ): EphemerisNeeds {
    const needs = detectorFamilies
      .filter((family) => families.has(family))
      .map((family) => familyEphemerisNeeds[family]);
    const azimuthElevation = azimuthElevationBodies.filter((body) =>
      needs.some((need) => need.azimuthElevation?.includes(body)),
    );
    const distance = distanceBodies.filter((body) =>
      needs.some((need) => need.distance?.includes(body)),
    );
    const illumination = illuminationBodies.filter((body) =>
      needs.some((need) => need.illumination?.includes(body)),
    );
    const wantsAllBodies = needs.some((need) => need.coordinate === "all");
    const featureBodies = new Set<Body>([
      ...azimuthElevation,
      ...distance,
      ...illumination,
    ]);

    return {
      azimuthElevationBodies: azimuthElevation,
      coordinateBodies: bodies.filter(
        (body) =>
          wantsAllBodies ||
          featureBodies.has(body) ||
          needs.some(
            (need) =>
              need.coordinate !== "all" && need.coordinate?.includes(body),
          ),
      ),
      distanceBodies: distance,
      illuminationBodies: illumination,
    };
  }
}
