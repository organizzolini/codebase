import { Injectable } from "@nestjs/common";
import _ from "lodash";

import { LoggerService } from "@codebase/observability";

import { MathService } from "../../../../../ephemeris/modules/math/math.service";

import { DailyCyclesBuilderService } from "./daily-cycles-builder.service";

import type { DetectedCalendarEvent } from "../../../../../calendar-events/calendar-events.types";
import type { AzimuthElevationEphemeris } from "../../../../../ephemeris/ephemeris.types";
import type { DailyCycleWindows } from "./daily-cycles.types";
import type { Moment } from "moment-timezone";

/**
 * Detects daily solar and lunar cycle events based on azimuth and elevation data.
 *
 * Identifies the four key daily positions for both Sun and Moon: rise (horizon crossing
 * upward), zenith (highest point), set (horizon crossing downward), and nadir (lowest point).
 */
@Injectable()
export class DailyCyclesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly mathService: MathService,
    private readonly dailyCyclesBuilderService: DailyCyclesBuilderService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(DailyCyclesService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The moonrise and lunar zenith events a minute's windows show. */
  private getMoonriseAndLunarZenithEvents(
    windows: DailyCycleWindows,
    minute: Moment,
  ): DetectedCalendarEvent[] {
    const events: DetectedCalendarEvent[] = [];

    if (this.dailyCyclesBuilderService.isRise(windows.clearance)) {
      events.push(this.dailyCyclesBuilderService.buildMoonriseEvent(minute));
    }
    if (this.mathService.isMaximum({ ...windows.elevation })) {
      events.push(this.dailyCyclesBuilderService.buildLunarZenithEvent(minute));
    }

    return events;
  }

  /** The moonset and lunar nadir events a minute's windows show. */
  private getMoonsetAndLunarNadirEvents(
    windows: DailyCycleWindows,
    minute: Moment,
  ): DetectedCalendarEvent[] {
    const events: DetectedCalendarEvent[] = [];

    if (this.dailyCyclesBuilderService.isSet(windows.clearance)) {
      events.push(this.dailyCyclesBuilderService.buildMoonsetEvent(minute));
    }
    if (this.mathService.isMinimum({ ...windows.elevation })) {
      events.push(this.dailyCyclesBuilderService.buildLunarNadirEvent(minute));
    }

    return events;
  }

  /** The sunrise and solar zenith events a minute's windows show. */
  private getSunriseAndSolarZenithEvents(
    windows: DailyCycleWindows,
    minute: Moment,
  ): DetectedCalendarEvent[] {
    const events: DetectedCalendarEvent[] = [];

    if (this.dailyCyclesBuilderService.isRise(windows.clearance)) {
      events.push(this.dailyCyclesBuilderService.buildSunriseEvent(minute));
    }
    if (this.mathService.isMaximum({ ...windows.elevation })) {
      events.push(this.dailyCyclesBuilderService.buildSolarZenithEvent(minute));
    }

    return events;
  }

  /** The sunset and solar nadir events a minute's windows show. */
  private getSunsetAndSolarNadirEvents(
    windows: DailyCycleWindows,
    minute: Moment,
  ): DetectedCalendarEvent[] {
    const events: DetectedCalendarEvent[] = [];

    if (this.dailyCyclesBuilderService.isSet(windows.clearance)) {
      events.push(this.dailyCyclesBuilderService.buildSunsetEvent(minute));
    }
    if (this.mathService.isMinimum({ ...windows.elevation })) {
      events.push(this.dailyCyclesBuilderService.buildSolarNadirEvent(minute));
    }

    return events;
  }

  /** The elevation and horizon clearance windows around a minute for one body. */
  private getWindows(args: {
    body: "moon" | "sun";
    ephemeris: AzimuthElevationEphemeris;
    minute: Moment;
  }): DailyCycleWindows {
    const { body, ephemeris, minute } = args;

    return {
      clearance: this.dailyCyclesBuilderService.getHorizonClearanceWindow({
        body,
        ephemeris,
        minute,
      }),
      elevation: this.dailyCyclesBuilderService.getElevationWindow({
        ephemeris,
        minute,
      }),
    };
  }

  // 🌎 Public Methods

  /**
   * Detects daily solar cycle events at a specific time point.
   *
   * Analyzes Sun's elevation angle over three consecutive minutes to identify the
   * four key daily events: sunrise (true elevation crosses −0.8333° upward), solar
   * zenith (local maximum elevation), sunset (true elevation crosses −0.8333°
   * downward), and solar nadir (local minimum elevation).
   *
   *
   * @remarks
   * - Uses ±1 minute window (previous, current, next) for event detection
   * - **Sunrise**: True elevation crosses the standard −0.8333° moving upward (isRise)
   * - **Solar Zenith**: Local maximum elevation (typically near local noon)
   * - **Sunset**: True elevation crosses the standard −0.8333° moving downward (isSet)
   * - **Solar Nadir**: Local minimum elevation (typically near local midnight)
   * - Returns empty array if no event detected at this time
   * - At most one event type detected per minute (events well-separated in time)
   * - Elevation is measured from horizon: 0° = horizon, 90° = directly overhead (zenith)
   * - Rise and set use true elevation against 34′ standard refraction plus the 16′ semidiameter
   *
   * @see {@link isRise} for sunrise detection (horizon crossing upward)
   * @see {@link isSet} for sunset detection (horizon crossing downward)
   * @see {@link isMaximum} for solar zenith detection (elevation maximum)
   * @see {@link isMinimum} for solar nadir detection (elevation minimum)
   * @see {@link buildSunriseEvent} for sunrise event formatting
   * @see {@link buildSolarZenithEvent} for zenith event formatting
   * @see {@link buildSunsetEvent} for sunset event formatting
   * @see {@link buildSolarNadirEvent} for nadir event formatting
   *
   * @example
   * ```typescript
   * const events = getDailySolarCycleEvents({
   *   currentMinute: moment('2026-01-21T12:15:00Z'),
   *   sunAzimuthElevationEphemeris: ephemeris
   * });
   * // Returns: [{ summary: "☀️⬆️ Solar Zenith", start: ..., ... }]
   * ```
   */
  /**
   * Creates a lunar nadir calendar event.
   */
  buildLunarNadirEvent(date: Moment): DetectedCalendarEvent {
    return this.dailyCyclesBuilderService.buildLunarNadirEvent(date);
  }

  /**
   * Creates a lunar zenith (culmination) calendar event.
   */
  buildLunarZenithEvent(date: Moment): DetectedCalendarEvent {
    return this.dailyCyclesBuilderService.buildLunarZenithEvent(date);
  }

  /**
   * Creates a moonrise calendar event.
   */
  buildMoonriseEvent(date: Moment): DetectedCalendarEvent {
    return this.dailyCyclesBuilderService.buildMoonriseEvent(date);
  }

  /**
   * Creates a moonset calendar event.
   */
  buildMoonsetEvent(date: Moment): DetectedCalendarEvent {
    return this.dailyCyclesBuilderService.buildMoonsetEvent(date);
  }

  /**
   * Creates a formatted calendar event for solar nadir (solar midnight).
   */
  buildSolarNadirEvent(date: Moment): DetectedCalendarEvent {
    return this.dailyCyclesBuilderService.buildSolarNadirEvent(date);
  }

  /**
   * Creates a formatted calendar event for solar zenith (solar noon).
   */
  buildSolarZenithEvent(date: Moment): DetectedCalendarEvent {
    return this.dailyCyclesBuilderService.buildSolarZenithEvent(date);
  }

  /**
   * Creates a formatted calendar event for sunrise.
   */
  buildSunriseEvent(date: Moment): DetectedCalendarEvent {
    return this.dailyCyclesBuilderService.buildSunriseEvent(date);
  }

  /**
   * Creates a formatted calendar event for sunset.
   */
  buildSunsetEvent(date: Moment): DetectedCalendarEvent {
    return this.dailyCyclesBuilderService.buildSunsetEvent(date);
  }

  /**
   * Runs both solar and lunar per-minute detectors and concatenates all hits.
   */
  detect(args: {
    minute: Moment;
    moonAzimuthElevationEphemeris: AzimuthElevationEphemeris;
    sunAzimuthElevationEphemeris: AzimuthElevationEphemeris;
  }): DetectedCalendarEvent[] {
    const events = [
      ...this.getDailySolarCycleEvents(args),
      ...this.getDailyLunarCycleEvents(args),
    ];
    this.logger.debug("🔍 Detected daily cycle events", undefined, {
      count: events.length,
    });
    return events;
  }

  /**
   * Pairs each moonrise with the moonset after it into the span the Moon is up,
   * and each moonset with the moonrise after it into the span it is down.
   */
  detectProgressive(events: DetectedCalendarEvent[]): DetectedCalendarEvent[] {
    const crossings = _.sortBy(
      events.filter(
        (event) =>
          event.tags.includes("Moonrise") || event.tags.includes("Moonset"),
      ),
      (event) => event.start.valueOf(),
    );

    return crossings.slice(0, -1).flatMap((beginning, index) => {
      const ending = crossings[index + 1];

      if (ending === undefined) {
        return [];
      }
      if (
        beginning.tags.includes("Moonrise") &&
        ending.tags.includes("Moonset")
      ) {
        return [
          this.dailyCyclesBuilderService.getMoonUpDurationEvent(
            beginning,
            ending,
          ),
        ];
      }
      if (
        beginning.tags.includes("Moonset") &&
        ending.tags.includes("Moonrise")
      ) {
        return [
          this.dailyCyclesBuilderService.getMoonDownDurationEvent(
            beginning,
            ending,
          ),
        ];
      }

      return [];
    });
  }

  /**
   * Detects moonrise, zenith, moonset, and nadir at a minute; rise and set use
   * −(34′ refraction + semidiameter).
   */
  getDailyLunarCycleEvents(args: {
    minute: Moment;
    moonAzimuthElevationEphemeris: AzimuthElevationEphemeris;
  }): DetectedCalendarEvent[] {
    const { minute, moonAzimuthElevationEphemeris } = args;
    const windows = this.getWindows({
      body: "moon",
      ephemeris: moonAzimuthElevationEphemeris,
      minute,
    });

    return [
      ...this.getMoonriseAndLunarZenithEvents(windows, minute),
      ...this.getMoonsetAndLunarNadirEvents(windows, minute),
    ];
  }

  /**
   * Detects sunrise, zenith, sunset, and nadir at a minute by comparing the
   * previous, current, and next minute.
   */
  getDailySolarCycleEvents(args: {
    minute: Moment;
    sunAzimuthElevationEphemeris: AzimuthElevationEphemeris;
  }): DetectedCalendarEvent[] {
    const { minute, sunAzimuthElevationEphemeris } = args;
    const windows = this.getWindows({
      body: "sun",
      ephemeris: sunAzimuthElevationEphemeris,
      minute,
    });

    return [
      ...this.getSunriseAndSolarZenithEvents(windows, minute),
      ...this.getSunsetAndSolarNadirEvents(windows, minute),
    ];
  }
}
